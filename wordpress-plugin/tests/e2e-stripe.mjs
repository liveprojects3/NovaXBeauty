// Real end-to-end check against the Stripe SANDBOX (setup: see e2e-common.mjs).
//
//   test shop (WordPress + WooCommerce + the plugin)  --create/status-->  this site's gateway (:3100)
//        ^                                                                  |  real test-mode PaymentIntents
//        └------------- ping <---- gateway <---- `stripe listen` forwarding real test-mode events
//
// The customer's card step is done through Stripe's API with Stripe's test payment methods.
// The in-browser card form is exercised by e2e-browser.mjs.
import { GATEWAY, SHARED, STORE_NAME, checkout, confirmPage, countNotes, eq, info, ok, php, sleep, step, stripe, summary, until, withRealGateway } from './e2e-common.mjs';

const CONFIRMED = 'Payment confirmed by the payment gateway';
const customerPays = (o, method = 'pm_card_visa') =>
  stripe.paymentIntents.confirm(o.pi, { payment_method: method, return_url: `${GATEWAY}/return?pi=${o.pi}` });
const gatewayPost = (path, body) =>
  fetch(`${GATEWAY}${path}`, { method: 'POST', headers: { Authorization: `Bearer ${SHARED}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

console.log('Sandbox end-to-end (Stripe TEST mode)\n');

await withRealGateway(async () => {
  console.log('Wiring');
  await step('the gateway is up, accepts the shared secret and is in Stripe TEST mode', async () => {
    const r = await (await gatewayPost('/api/payments/ping', {})).json();
    eq([r.ok, r.livemode, r.stripeConfigured, r.webhookConfigured, r.merchantWebhookConfigured], [true, false, true, true, true]);
  });
  await step('the plugin settings screen reaches the gateway', async () => {
    const html = await php(`$g = new HCP_Gateway(); delete_transient( 'hcp_ping_' . md5( get_option( 'woocommerce_hosted_card_settings' )['api_base_url'] . get_option( 'woocommerce_hosted_card_settings' )['api_secret'] ) ); return wp_strip_all_tags( $g->generate_connection_status_html( 'connection', array( 'title' => 'Connection' ) ) );`);
    ok(/Connected to the gateway/.test(html) && /TEST mode/.test(html), html);
  });

  console.log('\nA normal payment');
  const a = await checkout();
  await step('checkout opens a real PaymentIntent with the right amount and metadata', async () => {
    ok(a.redirect === `${GATEWAY}/pay?pi=${a.pi}`, a.redirect);
    const pi = await stripe.paymentIntents.retrieve(a.pi);
    eq([pi.amount, pi.currency, pi.status, pi.livemode], [2000, 'usd', 'requires_payment_method', false]);
    eq(pi.metadata.orderId, String(a.id));
    eq([pi.description, pi.metadata.seller], [`Order ${a.id}`, STORE_NAME]);
    ok(pi.metadata.returnPath.startsWith(`/checkout/order-received/${a.id}/?key=wc_order_`), pi.metadata.returnPath);
  });
  await step('the pay page shows the seller, the order and the exact amount', async () => {
    const html = (await (await fetch(a.redirect)).text()).replace(/<!-- -->/g, '');
    ok(html.includes(`Pay ${STORE_NAME}`), 'names the seller');
    ok(html.includes('$20.00'), 'amount');
    ok(html.includes(`#${a.id}`), 'order number');
  });
  await step('a PaymentIntent the gateway did not open cannot be read or cancelled through it', async () => {
    const stranger = await stripe.paymentIntents.create({ amount: 1234, currency: 'usd' });
    const s = await gatewayPost('/api/payments/status', { paymentIntentId: stranger.id });
    const c = await gatewayPost('/api/payments/cancel', { paymentIntentId: stranger.id });
    eq([s.status, c.status], [404, 404]);
    eq((await stripe.paymentIntents.retrieve(stranger.id)).status, 'requires_payment_method', 'left untouched');
    await stripe.paymentIntents.cancel(stranger.id);
  });
  await step('paying with a Visa test card: the webhook alone finalizes the order, exactly once', async () => {
    const stockBefore = (await info(a.id)).stock;
    await customerPays(a);
    await until('the order to be processing (from the real webhook)', async () => (await info(a.id)).status === 'processing');
    eq(await confirmPage(a), 'verified');
    await sleep(4000);
    const s = await info(a.id);
    eq(countNotes(s.notes, CONFIRMED), 1, 'one confirmation');
    ok(s.notes.some((n) => n.includes('[TEST MODE]')), 'labelled as a test payment');
    eq(s.stock, stockBefore - 1, 'stock reduced once');
  });
  await step('the pay page now says the order is already paid', async () => {
    ok((await (await fetch(a.redirect)).text()).includes('This order is already paid'));
  });
  await step('the gateway refuses to cancel a paid payment', async () => {
    const r = await gatewayPost('/api/payments/cancel', { paymentIntentId: a.pi });
    eq([r.status, (await r.json()).status], [409, 'succeeded']);
  });

  console.log('\nDeclines, then a retry on the same payment');
  const b = await checkout();
  for (const [method, label] of [['pm_card_chargeDeclined', 'generic decline'], ['pm_card_chargeDeclinedInsufficientFunds', 'insufficient funds']]) {
    await step(`${label}: the order stays pending with a note`, async () => {
      const before = countNotes((await info(b.id)).notes, 'declined');
      let code;
      try {
        await customerPays(b, method);
      } catch (e) {
        code = e.code;
      }
      eq(code, 'card_declined');
      await until('the decline note', async () => countNotes((await info(b.id)).notes, 'declined') > before);
      eq((await info(b.id)).status, 'pending');
      eq((await stripe.paymentIntents.retrieve(b.pi)).status, 'requires_payment_method');
    });
  }
  await step('retrying checkout reuses the same PaymentIntent', async () => {
    const again = await php(`$g = WC()->payment_gateways()->payment_gateways()['hosted_card']; return $g->process_payment( ${b.id} );`);
    eq(again.redirect, b.redirect);
  });
  await step('a good card on the same payment pays the order', async () => {
    await customerPays(b);
    await until('the order to be processing', async () => (await info(b.id)).status === 'processing');
    eq(countNotes((await info(b.id)).notes, CONFIRMED), 1);
  });

  console.log('\n3-D Secure and a changed total');
  const c = await checkout();
  await step('a payment waiting on the bank is "not completed" and the order is left alone', async () => {
    eq((await customerPays(c, 'pm_card_authenticationRequired')).status, 'requires_action');
    eq(await confirmPage(c), 'not_completed');
    eq((await info(c.id)).status, 'pending');
  });
  await step('a changed order total cancels the old payment and opens a new one', async () => {
    await php(`$o = wc_get_order( ${c.id} ); $o->set_total( 33.50 ); $o->save(); return true;`);
    const res = await php(`$g = WC()->payment_gateways()->payment_gateways()['hosted_card']; return $g->process_payment( ${c.id} );`);
    ok(res.redirect && res.redirect !== c.redirect, 'a new link');
    eq((await stripe.paymentIntents.retrieve(c.pi)).status, 'canceled');
    const fresh = await stripe.paymentIntents.retrieve(new URL(res.redirect).searchParams.get('pi'));
    eq(fresh.amount, 3350);
  });

  console.log('\nRefunds made in Stripe');
  await step('a partial refund only adds a note', async () => {
    await stripe.refunds.create({ payment_intent: a.pi, amount: 500 });
    await until('the partial-refund note', async () => (await info(a.id)).notes.some((n) => n.includes('Partial refund of 5.00 USD')));
    const s = await info(a.id);
    eq([s.status, s.refunds], ['processing', 0]);
  });
  await step('refunding the rest marks the order refunded', async () => {
    await stripe.refunds.create({ payment_intent: a.pi, amount: 1500 });
    await until('the order to be refunded', async () => (await info(a.id)).status === 'refunded');
    const s = await info(a.id);
    eq([s.refunded, s.refunds], [20, 1]);
  });
});

summary();
