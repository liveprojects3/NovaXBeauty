// Places a genuine WooCommerce order the way a shopper would, in whichever configuration the rig is in:
//
//   'legacy'  a guest, using the classic shortcode checkout form (?wc-ajax=checkout)
//   'prod'    a LOGGED-IN customer, using the Checkout BLOCK's Store API (what the live shop uses)
//
// Both end at the same place: the plugin's process_payment ran, the gateway opened a payment, and
// the shopper was handed the hosted pay page URL.

export class Jar {
  cookies = new Map();
  absorb(res) {
    for (const sc of res.headers.getSetCookie()) {
      const kv = sc.split(';')[0];
      const i = kv.indexOf('=');
      this.cookies.set(kv.slice(0, i), kv.slice(i + 1));
    }
  }
  header() {
    return [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ');
  }
}

/** A tiny browser: sends the jar's cookies and follows redirects by hand. */
export async function browse(url, jar, init = {}) {
  let res = await fetch(url, { redirect: 'manual', ...init, headers: { cookie: jar.header(), ...(init.headers || {}) } });
  jar.absorb(res);
  for (let i = 0; i < 5 && res.status >= 300 && res.status < 400 && res.headers.get('location'); i++) {
    res = await fetch(new URL(res.headers.get('location'), url), { redirect: 'manual', headers: { cookie: jar.header() } });
    jar.absorb(res);
  }
  return res;
}

export const SHOPPER = { user: 'shopper', pass: 'shopper-pass-123' };

export async function logIn(SITE, jar, { user, pass } = SHOPPER) {
  const res = await fetch(`${SITE}/wp-login.php`, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie: 'wordpress_test_cookie=WP%20Cookie%20check' },
    body: new URLSearchParams({ log: user, pwd: pass, 'wp-submit': 'Log In', redirect_to: `${SITE}/`, testcookie: '1' }),
  });
  jar.absorb(res);
  if (![...jar.cookies.keys()].some((k) => k.startsWith('wordpress_logged_in_'))) {
    throw new Error(`Could not log in as ${user} (HTTP ${res.status}).`);
  }
}

const BILLING = {
  first_name: 'Ada',
  last_name: 'Sandbox',
  address_1: '1 Test Street',
  address_2: '',
  city: 'Testville',
  state: 'CA',
  postcode: '90001',
  country: 'US',
  email: 'ada.sandbox@example.com',
  phone: '5555550100',
};

// Extra required Checkout block fields the shop adds, if any. Fill in once the shop's checkout is known.
export const LIVE_SHOP_FIELDS = {};

async function viaBlocksStoreApi({ SITE, jar, productId, fields = LIVE_SHOP_FIELDS }) {
  await logIn(SITE, jar);
  // The REST nonce core hands to a logged-in browser, then the Store API's own nonce.
  const rest = (await (await browse(`${SITE}/wp-admin/admin-ajax.php?action=rest-nonce`, jar)).text()).trim();
  const cart = await fetch(`${SITE}/wp-json/wc/store/v1/cart`, { headers: { cookie: jar.header(), 'X-WP-Nonce': rest } });
  jar.absorb(cart);
  const store = cart.headers.get('nonce') || cart.headers.get('x-wc-store-api-nonce') || '';
  const headers = {
    'content-type': 'application/json',
    cookie: jar.header(),
    'X-WP-Nonce': rest,
    Nonce: store,
    'X-WC-Store-API-Nonce': store,
  };

  // A logged-in shopper's cart is saved on their account and survives between visits, so start from empty.
  const clear = await fetch(`${SITE}/wp-json/wc/store/v1/cart/items`, { method: 'DELETE', headers });
  jar.absorb(clear);

  const add = await fetch(`${SITE}/wp-json/wc/store/v1/cart/add-item`, { method: 'POST', headers, body: JSON.stringify({ id: productId, quantity: 1 }) });
  jar.absorb(add);
  if (!add.ok) throw new Error(`add-item failed: HTTP ${add.status} ${(await add.text()).slice(0, 300)}`);

  const res = await fetch(`${SITE}/wp-json/wc/store/v1/checkout`, {
    method: 'POST',
    headers: { ...headers, cookie: jar.header() },
    body: JSON.stringify({ billing_address: BILLING, shipping_address: BILLING, payment_method: 'hosted_card', payment_data: [], extensions: {}, additional_fields: fields }),
  });
  jar.absorb(res);
  const body = await res.json();
  if (!res.ok || body.payment_result?.payment_status !== 'success') {
    throw new Error(`block checkout was refused: HTTP ${res.status} ${JSON.stringify(body).replace(/<[^>]*>/g, ' ').slice(0, 500)}`);
  }
  return { orderId: Number(body.order_id), key: body.order_key, redirect: body.payment_result.redirect_url };
}

async function viaClassicForm({ SITE, jar, productId, php }) {
  await browse(`${SITE}/?add-to-cart=${productId}`, jar);
  const page = await (await browse(`${SITE}/checkout/`, jar)).text();
  const nonce = (page.match(/name="woocommerce-process-checkout-nonce"[^>]*value="([^"]+)"/) || page.match(/value="([^"]+)"[^>]*name="woocommerce-process-checkout-nonce"/) || [])[1];
  if (!nonce) throw new Error('Could not find the classic checkout nonce.');
  const form = new URLSearchParams({
    billing_first_name: BILLING.first_name, billing_last_name: BILLING.last_name, billing_country: BILLING.country,
    billing_address_1: BILLING.address_1, billing_city: BILLING.city, billing_state: BILLING.state, billing_postcode: BILLING.postcode,
    billing_phone: BILLING.phone, billing_email: BILLING.email, payment_method: 'hosted_card', terms: 'on', 'terms-field': '1',
    'woocommerce-process-checkout-nonce': nonce, _wp_http_referer: '/checkout/',
  });
  const res = await fetch(`${SITE}/?wc-ajax=checkout`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', cookie: jar.header() }, body: form });
  const body = await res.json();
  if (body.result !== 'success') {
    const why = String(body.messages || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    throw new Error(`checkout was refused: ${why.slice(0, 400)}`);
  }
  const id = await php(`$ids = wc_get_orders( array( 'limit' => 1, 'orderby' => 'id', 'order' => 'DESC', 'return' => 'ids' ) ); return (int) $ids[0];`);
  const key = await php(`return wc_get_order( ${id} )->get_order_key();`);
  return { orderId: id, key, redirect: body.redirect };
}

/**
 * @param {{SITE:string, php:(code:string)=>Promise<any>, affiliateId?:number, jar?:Jar}} o
 * @returns {Promise<{orderId:number, key:string, pi:string, redirect:string, jar:Jar, mode:string}>}
 */
export async function placeOrder({ SITE, php, affiliateId, jar = new Jar(), fields }) {
  const mode = (await php(`return get_option( 'hcp_test_mode' );`)) || 'legacy';
  const productId = await php(`return (int) get_option( 'hcp_test_product_id' );`);
  // Affiliatly's own visitor cookie, in the format its plugin parses: the shopper arrived through an affiliate link.
  if (affiliateId) jar.cookies.set('affiliatly_v3', `v3&id_user=12&id_token=tok123&aff_uid=${affiliateId}`);

  const placed = mode === 'prod' ? await viaBlocksStoreApi({ SITE, jar, productId, ...(fields ? { fields } : {}) }) : await viaClassicForm({ SITE, jar, productId, php });
  const pi = new URL(placed.redirect).searchParams.get('pi');
  return { ...placed, pi, jar, mode };
}
