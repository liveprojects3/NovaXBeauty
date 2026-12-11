// Local end-to-end check of the WHOLE flow, with no Stripe account and no network:
//
//   test shop (real WordPress + WooCommerce + the plugin)  --create/status/cancel-->  THIS SITE's real gateway (:3100)
//        ^                                                                                  |  a fake Stripe (:4111)
//        └---------------- ping (shared secret) <---- gateway <---- signed Stripe webhooks sent by this script
//
// What is real: WordPress, WooCommerce, the Hosted Card Payments plugin, this site's gateway routes and pages.
// What is faked: only Stripe itself (the fake keeps PaymentIntents in memory; this script plays "the customer
// paid" and "Stripe sent a webhook", signing the webhook exactly as Stripe does).
//
//   1. node rig.mjs                         (here, leave it running: WordPress on :9400)
//   2. in the repo root: npm run build, then start the gateway on :3100 with the environment printed below
//   3. node e2e-local.mjs
import { createHmac } from 'node:crypto';
import { startFakeStripe } from '../../scripts/gateway-test/fake-stripe.mjs';
import { placeOrder } from './shop-checkout.mjs';

const GATEWAY = 'http://localhost:3100';
const SITE = 'http://127.0.0.1:9400';
const SECRET = 'c'.repeat(64);
const WHSEC = 'whsec_test_fixture_only_not_a_real_secret';

console.log(`Gateway environment this script expects (all fixture values):
  STORE_NAME="Test Shop" STORE_URL=${SITE} GATEWAY_API_SECRET=${SECRET}
  STRIPE_SECRET_KEY=sk_test_fixture NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_fixture
  STRIPE_WEBHOOK_SECRET=${WHSEC}
  STRIPE_API_BASE_URL=http://127.0.0.1:4111 NEXT_PUBLIC_SITE_URL=${GATEWAY}\n`);

const stripe = await startFakeStripe(4111);

let passed = 0;
let failed = 0;
const failures = [];
async function step(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failed++;
    failures.push({ name, message: e.message });
    console.log(`  ✗ ${name}\n      ${e.message.split('\n').join('\n      ')}`);
  }
}
const eq = (a, b, m = 'values differ') => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
};
const ok = (c, m = 'assertion failed') => {
  if (!c) throw new Error(m);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(label, fn, timeoutMs = 30000, everyMs = 500) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const v = await fn();
    if (v) return v;
    await sleep(everyMs);
  }
  throw new Error(`timed out waiting for: ${label}`);
}

const php = async (body) => {
  const r = await fetch('http://127.0.0.1:9500/php', { method: 'POST', body: JSON.stringify({ body }) }).then((x) => x.json());
  if (!r.ok) throw new Error(r.error);
  return r.value;
};
const info = (id) =>
  php(`
  $o = wc_get_order( ${id} );
  $notes = array_map( function ( $n ) { return $n->content; }, wc_get_order_notes( array( 'order_id' => ${id}, 'orderby' => 'date_created', 'order' => 'ASC' ) ) );
  $p = wc_get_product( get_option( 'hcp_test_product_id' ) );
  return array( 'status' => $o->get_status(), 'notes' => array_values( $notes ), 'pi' => (string) $o->get_meta( '_hcp_payment_intent_id' ),
    'stock' => $p->get_stock_quantity(), 'refunded' => (float) $o->get_total_refunded(), 'refunds' => count( $o->get_refunds() ),
    'key' => $o->get_order_key(), 'total' => (float) $o->get_total() );`);
const countNotes = (notes, s) => notes.filter((n) => n.includes(s)).length;
const confirmPage = async (o) => {
  const r = await fetch(`${SITE}/wp-json/hosted-card/v1/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order_id: o.id, order_key: o.key }) });
  return (await r.json()).state;
};
async function checkout() {
  const placed = await placeOrder({ SITE, php });
  const order = await info(placed.orderId);
  return { id: placed.orderId, pi: placed.pi, redirect: placed.redirect, key: placed.key, total: order.total };
}

// --- Stripe's webhook, signed the way Stripe signs it ---
const event = (type, object) =>
  JSON.stringify({ id: 'evt_local', object: 'event', type, data: { object }, api_version: '2025-01-01', created: 1763900000, livemode: false, pending_webhooks: 1, request: { id: null, idempotency_key: null } });
const sendWebhook = (type, object) => {
  const payload = event(type, object);
  const t = Math.floor(Date.now() / 1000);
  const sig = `t=${t},v1=${createHmac('sha256', WHSEC).update(`${t}.${payload}`).digest('hex')}`;
  return fetch(`${GATEWAY}/api/webhooks/stripe`, { method: 'POST', headers: { 'stripe-signature': sig, 'Content-Type': 'application/json' }, body: payload });
};
const piObject = (id) => ({ id, object: 'payment_intent', metadata: stripe.intents.get(id).metadata });

const post = (path, body, auth = true) =>
  fetch(GATEWAY + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: `Bearer ${SECRET}` } : {}) }, body: JSON.stringify(body) });

// ---------------------------------------------------------------------------------------------
// Point the test shop at THIS gateway, run, then put the shop back as it was.
const original = await php(`return get_option( 'woocommerce_hosted_card_settings' );`);
await php(`
  $s = get_option( 'woocommerce_hosted_card_settings' );
  $s['api_base_url'] = '${GATEWAY}';
  $s['api_secret']   = '${SECRET}';
  update_option( 'woocommerce_hosted_card_settings', $s );
  update_option( 'woocommerce_hold_stock_minutes', '0' );
  return true;`);

try {
  console.log('Wiring');
  await step('this site\'s gateway answers the shop\'s secret and reports the configuration', async () => {
    const r = await (await post('/api/payments/ping', {})).json();
    eq([r.ok, r.livemode, r.stripeConfigured, r.webhookConfigured, r.merchantWebhookConfigured], [true, false, true, true, true]);
    eq((await post('/api/payments/ping', {}, false)).status, 401);
  });
  await step('the plugin\'s settings screen reaches the gateway and reports the connection', async () => {
    const html = await php(`$g = new HCP_Gateway(); delete_transient( 'hcp_ping_' . md5( get_option( 'woocommerce_hosted_card_settings' )['api_base_url'] . get_option( 'woocommerce_hosted_card_settings' )['api_secret'] ) ); return wp_strip_all_tags( $g->generate_connection_status_html( 'connection', array( 'title' => 'Connection' ) ) );`);
    ok(/Connected to the gateway/.test(html) && /TEST mode/.test(html), html);
  });

  console.log('\nA normal payment');
  const a = await checkout();
  await step('WooCommerce checkout opens a payment on this site (no card details, no shop address in Stripe)', async () => {
    ok(a.pi && a.pi.startsWith('pi_'), `pi ${a.pi}`);
    eq(a.redirect, `${GATEWAY}/pay?pi=${a.pi}`);
    const pi = stripe.intents.get(a.pi);
    eq([pi.amount, pi.currency, pi.status], [2000, 'usd', 'requires_payment_method']);
    eq(pi.metadata.orderId, String(a.id));
    eq(Object.keys(pi.metadata).sort(), ['orderId', 'orderNumber', 'returnOrigin', 'returnPath', 'seller']);
    ok(!JSON.stringify(pi.metadata).includes('127.0.0.1'), 'the shop address must not be stored on the payment');
    ok(pi.metadata.returnPath.startsWith(`/checkout/order-received/${a.id}/?key=wc_order_`), pi.metadata.returnPath);
    eq((await info(a.id)).status, 'pending');
  });
  await step('the hosted pay page shows the seller, the order and the exact amount', async () => {
    const html = (await (await fetch(a.redirect)).text()).replace(/<!-- -->/g, '');
    ok(html.includes('Pay Test Shop'), 'names the seller');
    ok(html.includes('$20.00'), 'shows the amount');
    ok(html.includes(`#${a.id}`), 'shows the order');
    ok(html.includes('operated by NovaXBeauty to collect payment for Test Shop orders'), 'says who operates the page');
  });
  await step('a payment NOT opened by the shop cannot be read or cancelled through the gateway', async () => {
    stripe.intents.set('pi_stranger00001', { id: 'pi_stranger00001', object: 'payment_intent', amount: 1234, currency: 'usd', status: 'requires_payment_method', metadata: {}, livemode: false, latest_charge: null });
    eq([(await post('/api/payments/status', { paymentIntentId: 'pi_stranger00001' })).status, (await post('/api/payments/cancel', { paymentIntentId: 'pi_stranger00001' })).status], [404, 404]);
    eq(stripe.intents.get('pi_stranger00001').status, 'requires_payment_method', 'left untouched');
  });
  let stockBefore;
  await step('the customer pays: the webhook, a repeat webhook and the confirmation page finalize the order exactly once', async () => {
    stockBefore = (await info(a.id)).stock;
    stripe.pay(a.pi);
    eq((await sendWebhook('payment_intent.succeeded', piObject(a.pi))).status, 200);
    await until('the order to be processed', async () => (await info(a.id)).status === 'processing');
    eq((await sendWebhook('payment_intent.succeeded', piObject(a.pi))).status, 200);
    eq(await confirmPage(a), 'verified');
    await sleep(1500);
    const s = await info(a.id);
    eq(s.status, 'processing');
    eq(countNotes(s.notes, 'Payment confirmed by the payment gateway'), 1, 'one confirmation, however many things reported it');
    ok(s.notes.some((n) => n.includes('[TEST MODE]')), 'labelled as a test payment');
    eq(s.stock, stockBefore - 1, 'stock reduced once');
  });
  await step('the pay page now says the order is already paid', async () => {
    const html = await (await fetch(a.redirect)).text();
    ok(html.includes('This order is already paid'), 'already-paid page');
  });

  console.log('\nThe customer comes back before any webhook (this site\'s return page pings the shop itself)');
  const r = await checkout();
  await step('opening /return for a paid payment makes this site ping the shop, and the order is paid', async () => {
    stripe.pay(r.pi);
    const html = (await (await fetch(`${GATEWAY}/return?pi=${r.pi}&payment_intent=${r.pi}&redirect_status=succeeded`)).text()).replace(/<!-- -->/g, '');
    ok(html.includes('Payment confirmed'), 'confirmation page');
    ok(html.includes(`${SITE}/checkout/order-received/${r.id}/`), 'sends the customer back to the WooCommerce order page');
    await until('the order to be processed by the ping alone', async () => (await info(r.id)).status === 'processing');
    eq(countNotes((await info(r.id)).notes, 'Payment confirmed by the payment gateway'), 1);
  });

  console.log('\nA declined card, then a retry on the SAME payment');
  const b = await checkout();
  await step('a decline is noted on the order; the order stays pending and the payment stays open', async () => {
    stripe.intents.get(b.pi).last_payment_error = { code: 'card_declined', decline_code: 'insufficient_funds', message: 'Your card has insufficient funds.' };
    eq((await sendWebhook('payment_intent.payment_failed', piObject(b.pi))).status, 200);
    await until('the decline note', async () => (await info(b.id)).notes.some((n) => /declined/i.test(n)));
    eq((await info(b.id)).status, 'pending');
    eq(stripe.intents.get(b.pi).status, 'requires_payment_method', 'the same payment is still open');
  });
  await step('retrying checkout reuses that same payment (no second one is opened)', async () => {
    const before = stripe.intents.size;
    const again = await php(`$g = WC()->payment_gateways()->payment_gateways()['hosted_card']; return $g->process_payment( ${b.id} );`);
    eq(again.redirect, b.redirect);
    eq(stripe.intents.size, before, 'no new PaymentIntent');
  });
  await step('the customer pays on the same payment and the order is paid', async () => {
    delete stripe.intents.get(b.pi).last_payment_error;
    stripe.pay(b.pi);
    await sendWebhook('payment_intent.succeeded', piObject(b.pi));
    await until('the order to be processed', async () => (await info(b.id)).status === 'processing');
  });

  console.log('\nBank verification (3-D Secure) and an abandoned payment');
  const c = await checkout();
  await step('a payment still waiting on the bank is "not completed" and the order is left alone', async () => {
    stripe.setStatus(c.pi, 'requires_action');
    eq(await confirmPage(c), 'not_completed');
    eq((await info(c.id)).status, 'pending');
  });
  await step('the gateway refuses to cancel a payment that has been paid (409 with the real status)', async () => {
    const paid = await post('/api/payments/cancel', { paymentIntentId: a.pi });
    eq(paid.status, 409);
    eq((await paid.json()).status, 'succeeded');
  });

  console.log('\nA changed order total replaces the old payment');
  await step('the plugin cancels the stale payment here before opening a new one', async () => {
    const d = await checkout();
    await php(`$o = wc_get_order( ${d.id} ); $o->set_total( 33.50 ); $o->save(); return true;`);
    const res = await php(`$g = WC()->payment_gateways()->payment_gateways()['hosted_card']; return $g->process_payment( ${d.id} );`);
    ok(res.redirect && res.redirect !== d.redirect, 'a new payment link');
    eq(stripe.intents.get(d.pi).status, 'canceled', 'the old payment can no longer be paid');
    const fresh = new URL(res.redirect).searchParams.get('pi');
    eq(stripe.intents.get(fresh).amount, 3350);
  });

  console.log('\nRefunds made in Stripe');
  await step('a partial refund only adds a note', async () => {
    stripe.pay(a.pi, { amountRefunded: 500 });
    eq((await sendWebhook('charge.refunded', { id: 'ch_x', object: 'charge', payment_intent: a.pi })).status, 200);
    await until('the partial-refund note', async () => (await info(a.id)).notes.some((n) => n.includes('Partial refund of 5.00 USD')));
    const s = await info(a.id);
    eq(s.status, 'processing', 'status unchanged');
    eq(s.refunds, 0, 'no WooCommerce refund record invented');
  });
  await step('refunding the rest marks the order refunded, with a real WooCommerce refund record', async () => {
    stripe.pay(a.pi, { amountRefunded: 2000 });
    await sendWebhook('charge.refunded', { id: 'ch_x', object: 'charge', payment_intent: a.pi });
    await until('the order to be refunded', async () => (await info(a.id)).status === 'refunded');
    const s = await info(a.id);
    eq(s.refunded, 20);
    eq(s.refunds, 1);
  });

  console.log('\nWhen the shop is unreachable');
  await step('a ping for an order the shop does not know is accepted (nothing to retry)', async () => {
    stripe.intents.set('pi_ghost0000001', { id: 'pi_ghost0000001', object: 'payment_intent', amount: 1000, currency: 'usd', status: 'succeeded', metadata: { orderId: '99999', returnOrigin: '0', returnPath: '/x' }, livemode: false, latest_charge: 'ch_ghost0000001', _charge: { id: 'ch_ghost0000001', object: 'charge', paid: true, created: 1763900000, amount_refunded: 0 } });
    eq((await sendWebhook('payment_intent.succeeded', piObject('pi_ghost0000001'))).status, 200);
  });
} finally {
  await php(`update_option( 'woocommerce_hosted_card_settings', json_decode( ${JSON.stringify(JSON.stringify(original))}, true ) ); return true;`);
  await stripe.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) {
  for (const f of failures) console.log(` - ${f.name}\n     ${f.message}`);
  process.exitCode = 1;
}
