// End-to-end tests for the WooCommerce plugin, on real WordPress + WooCommerce.
//
//   cd wordpress-plugin/tests && npm install && npm test
//
// What is real: WordPress, WooCommerce, this plugin, WooCommerce's order lifecycle and emails
// (captured, not sent), HTTP between the shop and the gateway, and Affiliatly's own plugin code.
// What is faked: the gateway (fake-gateway.mjs, same contract) and therefore Stripe.
import { bootWordPress } from './boot.mjs';
import { placeOrder } from './shop-checkout.mjs';
import { SECRET, startFakeGateway } from './fake-gateway.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GW = 'http://127.0.0.1:4010';
const SITE = 'http://127.0.0.1:9400';
const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../hosted-card-payments');

// ---------------------------------------------------------------------------------------------
// A tiny test framework
// ---------------------------------------------------------------------------------------------
let passed = 0;
let failed = 0;
const failures = [];
// `--only=affil` runs just the sections whose title contains that text.
const only = ((process.argv.find((a) => a.startsWith('--only=')) || '').slice(7)).toLowerCase();
let currentSection = '';
async function test(name, fn) {
  if (only && !currentSection.toLowerCase().includes(only)) return;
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
const section = (title) => {
  currentSection = title;
  if (!only || title.toLowerCase().includes(only)) console.log(`\n${title}`);
};
const eq = (actual, expected, msg = 'values differ') => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${msg}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
};
const ok = (cond, msg = 'assertion failed') => {
  if (!cond) throw new Error(msg);
};
const has = (list, needle, msg) => ok(list.some((x) => String(x).includes(needle)), msg ?? `expected something containing "${needle}" in ${JSON.stringify(list)}`);
const lacks = (list, needle, msg) => ok(!list.some((x) => String(x).includes(needle)), msg ?? `did not expect "${needle}" in ${JSON.stringify(list)}`);
const count = (list, needle) => list.filter((x) => String(x).includes(needle)).length;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------------------------
// Boot (or attach to the long-running rig: `npm run rig` in one terminal, `npm run test:rig` here)
// ---------------------------------------------------------------------------------------------
const useRig = process.argv.includes('--rig');
let gateway;
let wp;
if (useRig) {
  console.log('Attaching to the running rig...');
  wp = {
    url: SITE,
    async php(body) {
      const r = await fetch('http://127.0.0.1:9500/php', { method: 'POST', body: JSON.stringify({ body }) }).then((x) => x.json());
      if (!r.ok) throw new Error(r.error);
      return r.value;
    },
    close: async () => {},
  };
  gateway = { close: async () => {} };
} else {
  gateway = await startFakeGateway({
    port: 4010,
    shopWebhookUrl: `${SITE}/wp-json/hosted-card/v1/webhook`,
    allowedOrigin: SITE,
  });
  console.log('Booting WordPress + WooCommerce (first run downloads them; later runs are faster)...');
  wp = await bootWordPress({ gatewayUrl: GW, secret: SECRET, withAffiliatly: true });
}
console.log(`Ready at ${wp.url}`);

// ---------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------
const post = (url, body, headers = {}) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

const gwSet = (id, patch) => post(`${GW}/__test/set`, { id, patch }).then((r) => r.json());
const gwState = () => fetch(`${GW}/__test/state`).then((r) => r.json());
const gwReset = () => post(`${GW}/__test/reset`, {});
const gwFailNext = (n = 1) => post(`${GW}/__test/fail-next`, { n });
const gwPingShop = (orderId, eventType, extra = {}) => post(`${GW}/__test/ping-shop`, { orderId, eventType, ...extra }).then((r) => r.json());
const gwCalls = async (p) => (await gwState()).calls.filter((c) => c.path === p);

const confirmPage = async (order) => {
  const r = await post(`${SITE}/wp-json/hosted-card/v1/confirm`, { order_id: order.id, order_key: order.key });
  return { status: r.status, body: await r.json() };
};

const resetProbe = () =>
  wp.php(`global $wpdb; $wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE 'hcp_probe_%'" ); return true;`);
const probe = (key) =>
  wp.php(
    `global $wpdb; $rows = $wpdb->get_results( "SELECT option_name, option_value FROM {$wpdb->options} WHERE option_name LIKE 'hcp_probe_${key}_%' ORDER BY option_name ASC" );
     return array_map( function ( $r ) { return maybe_unserialize( $r->option_value ); }, $rows );`,
  );
const hookCount = async (orderId, hook) => (await probe('hooks')).filter((h) => h.order === orderId && h.hook === hook).length;

const newOrder = (qty = 1) =>
  wp.php(`
  $o = wc_create_order();
  $o->add_product( wc_get_product( get_option( 'hcp_test_product_id' ) ), ${qty} );
  $o->set_billing_email( 'buyer@example.com' );
  $o->set_billing_first_name( 'Test' );
  $o->set_payment_method( 'hosted_card' );
  $o->set_payment_method_title( 'Credit / Debit Card' );
  $o->calculate_totals();
  $o->set_status( 'pending' );
  $o->save();
  return array( 'id' => $o->get_id(), 'key' => $o->get_order_key(), 'total' => (float) $o->get_total() );`);

const checkout = (id) => wp.php(`$g = WC()->payment_gateways()->payment_gateways()['hosted_card']; return $g->process_payment( ${id} );`);

const info = (id) =>
  wp.php(`
  $o = wc_get_order( ${id} );
  $notes = array_map( function ( $n ) { return $n->content; }, wc_get_order_notes( array( 'order_id' => ${id}, 'orderby' => 'date_created', 'order' => 'ASC' ) ) );
  $p = wc_get_product( get_option( 'hcp_test_product_id' ) );
  return array(
    'status'    => $o->get_status(),
    'notes'     => array_values( $notes ),
    'pi'        => (string) $o->get_meta( '_hcp_payment_intent_id' ),
    'previous'  => $o->get_meta( '_hcp_previous_payment_intents' ),
    'finalized' => (string) $o->get_meta( '_hcp_finalized' ),
    'review'    => (string) $o->get_meta( '_hcp_needs_review' ),
    'stock'     => $p->get_stock_quantity(),
    'claim'     => HCP_Claims::is_done( ${id} ),
    'refunded'  => (float) $o->get_total_refunded(),
    'refunds'   => count( $o->get_refunds() ),
    'key'       => $o->get_order_key(),
    'total'     => (float) $o->get_total(),
  );`);

const setStock = (n) => wp.php(`$p = wc_get_product( get_option( 'hcp_test_product_id' ) ); $p->set_stock_quantity( ${n} ); $p->save(); return true;`);
const setStatus = (id, status) => wp.php(`$o = wc_get_order( ${id} ); $o->update_status( '${status}' ); return true;`);

/** A payment that has genuinely succeeded at the gateway, for the order's exact total. */
const markPaid = async (order, pi, patch = {}) => gwSet(pi, { status: 'succeeded', amount: Math.round(order.total * 100), ...patch });

/** Takes an order from pending through a verified payment. Returns the order and its PaymentIntent. */
async function paidOrder(qty = 1) {
  const order = await newOrder(qty);
  await checkout(order.id);
  const { pi } = await info(order.id);
  await markPaid(order, pi);
  await confirmPage(order);
  return { order, pi };
}

try {
  // -------------------------------------------------------------------------------------------
  section('Setup');
  await test('every PHP file in the plugin parses', async () => {
    const r = await wp.php(`
    $errors = array();
    $it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( '/wordpress/wp-content/plugins/hosted-card-payments', FilesystemIterator::SKIP_DOTS ) );
    foreach ( $it as $f ) {
      if ( substr( (string) $f, -4 ) !== '.php' ) { continue; }
      try { token_get_all( file_get_contents( (string) $f ), TOKEN_PARSE ); }
      catch ( \\ParseError $e ) { $errors[] = basename( (string) $f ) . ':' . $e->getLine() . ' ' . $e->getMessage(); }
    }
    return $errors;`);
    eq(r, [], 'syntax errors');
  });

  await test('the gateway is registered, available, and the claims table exists', async () => {
    const r = await wp.php(`
    $g = WC()->payment_gateways()->payment_gateways();
    $t = $GLOBALS['wpdb']->prefix . 'hcp_claims';
    return array(
      'known'     => isset( $g['hosted_card'] ),
      'available' => isset( $g['hosted_card'] ) && $g['hosted_card']->is_available(),
      'table'     => (bool) $GLOBALS['wpdb']->get_var( "SELECT name FROM sqlite_master WHERE type='table' AND name='" . $t . "'" ),
    );`);
    eq(r, { known: true, available: true, table: true });
  });

  await test('a gateway that is not configured is not offered at checkout', async () => {
    const r = await wp.php(`
    $s = get_option( 'woocommerce_hosted_card_settings' );
    update_option( 'woocommerce_hosted_card_settings', array_merge( $s, array( 'api_secret' => '' ) ) );
    $g = new HCP_Gateway();
    $off = $g->is_available();
    update_option( 'woocommerce_hosted_card_settings', $s );
    return array( 'available_without_secret' => $off );`);
    eq(r.available_without_secret, false);
  });

  // -------------------------------------------------------------------------------------------
  section('Lesson 2: one payment per order');
  await test('checkout opens a PaymentIntent and sends the customer to the hosted pay page', async () => {
    await gwReset();
    const order = await newOrder();
    const r = await checkout(order.id);
    eq(r.result, 'success');
    ok(r.redirect.startsWith(`${GW}/pay?pi=pi_test_`), `redirect was ${r.redirect}`);

    const created = (await gwCalls('/api/payments/create'))[0].body;
    eq(created.orderId, String(order.id));
    eq(created.amount, 20);
    eq(created.currency, 'usd');
    ok(created.returnUrl.startsWith(`${SITE}/checkout/order-received/${order.id}/?key=wc_order_`), `returnUrl was ${created.returnUrl}`);

    const s = await info(order.id);
    eq(s.status, 'pending', 'the order stays pending until payment is verified');
    ok(s.pi.startsWith('pi_test_'));
  });

  await test('a retried checkout reuses the order\'s PaymentIntent instead of opening a second one', async () => {
    await gwReset();
    const order = await newOrder();
    const first = await checkout(order.id);
    const second = await checkout(order.id);
    const third = await checkout(order.id);
    eq(second.redirect, first.redirect);
    eq(third.redirect, first.redirect);
    eq((await gwCalls('/api/payments/create')).length, 1, 'create calls');
  });

  await test('if the gateway cannot be asked on a retry, no second payment is opened', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    await gwFailNext(1);
    const retry = await checkout(order.id);
    eq(retry.result, 'failure');
    eq((await gwCalls('/api/payments/create')).length, 1, 'create calls');
    const again = await checkout(order.id);
    eq(again.result, 'success', 'works again once the gateway is back');
    eq((await gwCalls('/api/payments/create')).length, 1, 'still only one payment');
  });

  await test('when the total changes, the old payable PaymentIntent is cancelled before a new one opens', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const before = await info(order.id);
    await wp.php(`$o = wc_get_order( ${order.id} ); $o->set_total( '40.00' ); $o->save(); return true;`);
    const r = await checkout(order.id);
    eq(r.result, 'success');
    const after = await info(order.id);
    ok(after.pi !== before.pi, 'a new PaymentIntent');
    eq((await gwState()).intents[before.pi].status, 'canceled', 'the old one can no longer be paid');
    eq((await gwState()).intents[after.pi].amount, 4000);
    eq(after.previous, [before.pi], 'the retired one is remembered');
  });

  await test('an order whose payment already succeeded goes to confirmation, never to a second payment', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await markPaid(order, pi);
    const r = await checkout(order.id);
    eq(r.result, 'success');
    ok(r.redirect.includes('/checkout/order-received/'), `redirect was ${r.redirect}`);
    eq((await gwCalls('/api/payments/create')).length, 1);
  });

  // -------------------------------------------------------------------------------------------
  section('Lesson 1: the confirmation race (the thank-you page asks, it does not assume)');
  await test('before payment: "not completed", and the order is left alone', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const r = await confirmPage(order);
    eq(r.body.state, 'not_completed');
    const s = await info(order.id);
    eq(s.status, 'pending');
    eq(s.claim, false);
  });

  await test('when the gateway cannot be reached, the state is never "not paid"', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    await gwFailNext(1);
    const r = await confirmPage(order);
    eq(r.body.state, 'needs_review');
    ok(r.body.state !== 'not_completed', 'a failed lookup must not read as "not paid"');
    eq((await info(order.id)).status, 'pending');
  });

  await test('the customer is redirected back BEFORE the webhook: asking the gateway finalizes the order', async () => {
    await gwReset();
    await resetProbe();
    await setStock(100);
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await markPaid(order, pi); // paid at Stripe; no webhook has arrived
    eq((await info(order.id)).status, 'pending', 'the stored status is only a snapshot');

    const r = await confirmPage(order);
    eq(r.body.state, 'verified');
    const s = await info(order.id);
    eq(s.status, 'processing');
    eq(s.stock, 99, 'stock reduced once');
    has(s.notes, `Payment confirmed by the payment gateway (${pi}`);
    has(s.notes, '[TEST MODE]', 'test payments are labelled');
  });

  await test('asking again changes nothing', async () => {
    await resetProbe();
    const { order } = await paidOrder();
    const r = await confirmPage(order);
    eq(r.body.state, 'verified');
    const s = await info(order.id);
    eq(count(s.notes, 'Payment confirmed by the payment gateway'), 1);
  });

  await test('a wrong order key gets nothing', async () => {
    const order = await newOrder();
    await checkout(order.id);
    const r = await confirmPage({ id: order.id, key: 'wc_order_not_the_key' });
    eq(r.status, 404);
    eq(r.body.state, 'invalid');
  });

  await test('processing at the gateway reads as "processing", not as a failure', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await gwSet(pi, { status: 'processing' });
    eq((await confirmPage(order)).body.state, 'processing');
    eq((await info(order.id)).status, 'pending');
  });

  await test('the thank-you page: unconfirmed orders start as "confirming" and never claim to be uncharged', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const url = `${SITE}/checkout/order-received/${order.id}/?key=${order.key}`;
    const html = await (await fetch(url)).text();
    ok(html.includes('HCP_THANKYOU'), 'the confirmation script is on the page');
    ok(html.includes('"initial":"confirming"'), 'it starts confirming');
    ok(html.includes('we are confirming your payment now'), 'the classic text is not "order received and paid"');
    const wrong = await (await fetch(`${SITE}/checkout/order-received/${order.id}/?key=wc_order_wrong`)).text();
    ok(!wrong.includes('HCP_THANKYOU'), 'no script for a visitor without the key');

    // Nothing the customer can read says they were not charged. The script's own copy table is
    // executed and inspected directly (comments that explain this rule are not customer-facing).
    const jsSrc = fs.readFileSync(path.join(PLUGIN, 'assets/js/thankyou.js'), 'utf8');
    const copyBlock = jsSrc.match(/var COPY = (\{[\s\S]*?\n\t\});/);
    ok(copyBlock, 'found the copy table in thankyou.js');
    const COPY = new Function(`return ${copyBlock[1]}`)();
    const sentences = [
      ...Object.values(COPY).flatMap((c) => [c.title, c.text]),
      ...[...jsSrc.matchAll(/createTextNode\(\s*'([^']*)'\s*\)/g)].map((m) => m[1]),
    ].map((t) => t.replace(/\u2019/g, "'").toLowerCase());
    const forbidden = /not been charged|haven't been charged|have not been charged|you were not charged|you haven't paid|no charge was made|nothing was charged/;
    ok(sentences.length >= 10, `read the customer-facing copy (${sentences.length} sentences)`);
    ok(sentences.every((t) => !forbidden.test(t)), 'thankyou.js tells the customer they were not charged');
    ok(!forbidden.test(html.toLowerCase()), 'the rendered page tells the customer they were not charged');
    // Every state that is not a confirmed payment is calm about it, and the one definitive message
    // (not completed) is careful about what it claims.
    for (const state of ['confirming', 'processing', 'needs_review']) {
      ok(/pay again|please don't|no need to pay/.test(`${COPY[state].text}`.replace(/\u2019/g, "'").toLowerCase()), `${state}: tells the customer not to pay twice`);
    }
    ok(sentences.some((t) => t.includes("if you believe you already paid, please don't pay again")), 'the not-completed message warns against paying twice');
  });

  // -------------------------------------------------------------------------------------------
  section('Lesson 7: trust model (a webhook body is never the verdict)');
  await test('webhook authentication: no secret, wrong secret, bearer, and the fallback header', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    eq((await gwPingShop(order.id, 'succeeded', { auth: 'none' })).status, 401);
    eq((await gwPingShop(order.id, 'succeeded', { secret: 'x'.repeat(64) })).status, 401);
    eq((await gwPingShop(order.id, 'succeeded', { secret: 'short' })).status, 401);
    eq((await gwPingShop(order.id, 'succeeded')).status, 200, 'bearer');
    eq((await gwPingShop(order.id, 'succeeded', { auth: 'x-header' })).status, 200, 'X-Payment-Gateway-Secret');
  });

  await test('a "succeeded" ping for a payment that has not succeeded changes nothing', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const r = await gwPingShop(order.id, 'succeeded');
    eq(r.status, 200);
    const s = await info(order.id);
    eq(s.status, 'pending');
    eq(s.claim, false);
  });

  await test('a payment for the wrong amount is held for review, never marked paid', async () => {
    await gwReset();
    await resetProbe();
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await markPaid(order, pi, { amount: 1999 }); // 1 cent short
    const r = await gwPingShop(order.id, 'succeeded');
    eq(r.status, 200, 'no pointless retries');
    const s = await info(order.id);
    eq(s.status, 'on-hold');
    eq(s.review, 'yes');
    has(s.notes, 'NEEDS REVIEW');
    eq(await hookCount(order.id, 'woocommerce_payment_complete'), 0);
    await gwPingShop(order.id, 'succeeded');
    eq(count((await info(order.id)).notes, 'NEEDS REVIEW'), 1, 'one note, however many pings');
  });

  await test('a payment in the wrong currency is held for review too', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await markPaid(order, pi, { currency: 'eur' });
    await gwPingShop(order.id, 'succeeded');
    eq((await info(order.id)).status, 'on-hold');
  });

  await test('a PaymentIntent that belongs to another order is never applied', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await markPaid(order, pi);
    const intent = (await gwState()).intents[pi];
    await gwSet(pi, { metadata: { ...intent.metadata, orderId: '999999' } });
    await gwPingShop(order.id, 'succeeded');
    const s = await info(order.id);
    eq(s.status, 'pending');
    eq(s.claim, false);
  });

  await test('pings for unknown orders and for other payment methods are accepted and ignored', async () => {
    const other = await wp.php(`$o = wc_create_order(); $o->set_payment_method( 'cod' ); $o->save(); return $o->get_id();`);
    eq((await gwPingShop(99999999, 'succeeded')).status, 200);
    eq((await gwPingShop(other, 'succeeded')).status, 200);
    eq((await info(other)).status, 'pending');
  });

  await test('a malformed ping is rejected', async () => {
    const r = await post(`${SITE}/wp-json/hosted-card/v1/webhook`, { nope: true }, { Authorization: `Bearer ${SECRET}` });
    eq(r.status, 400);
  });

  // -------------------------------------------------------------------------------------------
  section('Lesson 6: webhook retries (a shop outage must not swallow the ping)');
  await test('if the gateway lookup fails, the shop answers 500 so the ping is redelivered; the next one finalizes', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await markPaid(order, pi);
    await gwFailNext(1);
    const first = await gwPingShop(order.id, 'succeeded');
    eq(first.status, 500, 'not 2xx: the gateway will ask Stripe to retry');
    eq((await info(order.id)).status, 'pending');
    const second = await gwPingShop(order.id, 'succeeded');
    eq(second.status, 200);
    eq((await info(order.id)).status, 'processing');
  });

  // -------------------------------------------------------------------------------------------
  section('Lesson 3: idempotent finalization');
  await test('claim: one winner, then busy, then done; stale claims can be taken over; released claims can be retaken', async () => {
    const r = await wp.php(`
    $id = 424242;
    // A finished claim is deliberately permanent (release() keeps it), so wipe the row itself: this
    // test must also pass on a rig that has already run it once.
    global $wpdb;
    $wpdb->delete( HCP_Claims::table(), array( 'order_id' => $id ) );
    $a = HCP_Claims::acquire( $id );
    $b = HCP_Claims::acquire( $id );
    HCP_Claims::complete( $id );
    $c = HCP_Claims::acquire( $id );
    $done = HCP_Claims::is_done( $id );

    $id2 = 424243;
    HCP_Claims::release( $id2 );
    HCP_Claims::acquire( $id2 );
    global $wpdb;
    $t = HCP_Claims::table();
    $wpdb->query( $wpdb->prepare( "UPDATE {$t} SET claimed_at = %s WHERE order_id = %d", gmdate( 'Y-m-d H:i:s', time() - 600 ), $id2 ) );
    $stale = HCP_Claims::acquire( $id2 );
    HCP_Claims::release( $id2 );
    $again = HCP_Claims::acquire( $id2 );
    HCP_Claims::release( $id2 );
    return array( 'first' => $a, 'second' => $b, 'after_complete' => $c, 'done' => $done, 'stale_takeover' => $stale, 'after_release' => $again );`);
    eq(r, { first: 'won', second: 'busy', after_complete: 'done', done: true, stale_takeover: 'won', after_release: 'won' });
  });

  await test('ten simultaneous webhook pings and confirmation-page checks finalize an order exactly once', async () => {
    await gwReset();
    await resetProbe();
    await setStock(100);
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await markPaid(order, pi);

    await Promise.all([
      ...Array.from({ length: 5 }, () => gwPingShop(order.id, 'succeeded')),
      ...Array.from({ length: 5 }, () => confirmPage(order)),
    ]);
    // Anything that lost the race should settle once the winner is done. (The confirm endpoint
    // throttles repeat calls for two seconds, so wait that out.)
    await sleep(2300);
    const final = await confirmPage(order);
    eq(final.body.state, 'verified');

    const s = await info(order.id);
    eq(s.status, 'processing');
    eq(count(s.notes, 'Payment confirmed by the payment gateway'), 1, 'one confirmation note');
    eq(s.stock, 99, 'stock reduced exactly once');
    eq(await hookCount(order.id, 'woocommerce_payment_complete'), 1, 'payment_complete fired once');
    eq(await hookCount(order.id, 'woocommerce_order_status_processing'), 1, 'status processing fired once');
    eq(await hookCount(order.id, 'hcp_payment_verified'), 1, 'hcp_payment_verified fired once');
  });

  await test('an admin re-check of an already finalized order does nothing twice', async () => {
    await resetProbe();
    const { order } = await paidOrder();
    await wp.php(`do_action( 'woocommerce_order_action_hcp_recheck', wc_get_order( ${order.id} ) ); do_action( 'woocommerce_order_action_hcp_recheck', wc_get_order( ${order.id} ) ); return true;`);
    const s = await info(order.id);
    eq(count(s.notes, 'Payment confirmed by the payment gateway'), 1);
    eq(await hookCount(order.id, 'woocommerce_payment_complete'), 1);
    has(s.notes, 'Re-check requested by an administrator');
  });

  // -------------------------------------------------------------------------------------------
  section('Lesson 4: a payment on a cancelled order brings it back');
  await test('declined, order cancelled, then the same payment succeeds: the order is reinstated as paid', async () => {
    await gwReset();
    await resetProbe();
    await setStock(100);
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await gwPingShop(order.id, 'failed');
    await setStatus(order.id, 'cancelled'); // the unpaid-order timer
    eq((await info(order.id)).status, 'cancelled');

    await markPaid(order, pi);
    const r = await confirmPage(order);
    eq(r.body.state, 'verified');
    const s = await info(order.id);
    eq(s.status, 'processing');
    eq(s.stock, 99, 'stock re-reserved');
    has(s.notes, 'Payment was received after this order had been cancelled');
    eq(s.review, '', 'nothing needs review when everything could be re-reserved');
    eq(await hookCount(order.id, 'hcp_order_reinstated'), 1);
    eq(await hookCount(order.id, 'woocommerce_payment_complete'), 1);
  });

  await test('reinstated, but the item sold out meanwhile: it is paid AND flagged for a person', async () => {
    await gwReset();
    await resetProbe();
    await setStock(100);
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await setStatus(order.id, 'cancelled');
    await setStock(0); // sold out in the meantime
    await markPaid(order, pi);
    await confirmPage(order);
    const s = await info(order.id);
    eq(s.status, 'processing', 'the money was received, so the order is honoured');
    eq(s.review, 'yes');
    has(s.notes, 'NEEDS REVIEW');
    has(s.notes, 'out of stock');
    const mail = await probe('mail');
    ok(mail.some((m) => /needs review/i.test(m.subject)), `an admin email was sent: ${JSON.stringify(mail.map((m) => m.subject))}`);
    await setStock(100);
  });

  await test('a failed attempt only leaves a note: the order is not cancelled, so a retry can still succeed', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await gwSet(pi, { lastPaymentError: { code: 'card_declined', declineCode: 'insufficient_funds', message: 'Declined' } });
    const r = await gwPingShop(order.id, 'failed');
    eq(r.status, 200);
    const s = await info(order.id);
    eq(s.status, 'pending');
    has(s.notes, 'declined');
    has(s.notes, 'insufficient_funds');
    await markPaid(order, pi);
    eq((await confirmPage(order)).body.state, 'verified');
    eq((await info(order.id)).status, 'processing');
  });

  // -------------------------------------------------------------------------------------------
  section('Lesson 5: refund sync');
  await test('a full refund in Stripe marks the order refunded, with a real WooCommerce refund record', async () => {
    await resetProbe();
    const { order, pi } = await paidOrder();
    await gwSet(pi, { amountRefunded: Math.round(order.total * 100) });
    const r = await gwPingShop(order.id, 'refunded');
    eq(r.status, 200);
    const s = await info(order.id);
    eq(s.status, 'refunded');
    eq(s.refunded, order.total, 'the refund is recorded in WooCommerce');
    eq(s.refunds, 1);
    ok((await hookCount(order.id, 'woocommerce_order_refunded')) >= 1, 'woocommerce_order_refunded fired, for anything listening');
    await gwPingShop(order.id, 'refunded');
    const again = await info(order.id);
    eq(again.refunds, 1, 'a repeated ping does not refund twice');
  });

  await test('a partial refund only adds a note: the status is not changed', async () => {
    const { order, pi } = await paidOrder();
    await gwSet(pi, { amountRefunded: 500 });
    await gwPingShop(order.id, 'refunded');
    const s = await info(order.id);
    eq(s.status, 'processing');
    eq(s.refunds, 0, 'no refund record is invented');
    has(s.notes, 'Partial refund of 5.00 USD (of 20.00 USD)');
    await gwPingShop(order.id, 'refunded');
    eq(count((await info(order.id)).notes, 'Partial refund'), 1, 'the same refund is not noted twice');
    await gwSet(pi, { amountRefunded: 800 });
    await gwPingShop(order.id, 'refunded');
    eq(count((await info(order.id)).notes, 'Partial refund'), 2, 'a further refund is noted');
  });

  await test('refunded before it was ever confirmed: recorded as refunded and never brought back to paid', async () => {
    await gwReset();
    await resetProbe();
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await markPaid(order, pi, { amountRefunded: Math.round(order.total * 100) });
    await gwPingShop(order.id, 'refunded');
    eq((await info(order.id)).status, 'refunded');
    // A late "succeeded" arrives afterwards.
    await gwPingShop(order.id, 'succeeded');
    await confirmPage(order);
    const s = await info(order.id);
    eq(s.status, 'refunded', 'a refunded order is never resurrected');
    eq(await hookCount(order.id, 'woocommerce_payment_complete'), 0);
  });

  await test('a full refund on an order that was cancelled only leaves a note', async () => {
    await gwReset();
    const order = await newOrder();
    await checkout(order.id);
    const { pi } = await info(order.id);
    await setStatus(order.id, 'cancelled');
    await markPaid(order, pi, { amountRefunded: Math.round(order.total * 100) });
    // Not finalized (a refunded payment on a cancelled order); sync_refund records it.
    await gwPingShop(order.id, 'refunded');
    const s = await info(order.id);
    eq(s.status, 'cancelled');
    has(s.notes, 'already cancelled');
  });

  // -------------------------------------------------------------------------------------------
  section('Safety net: reconciliation');

  // Orders left over from earlier runs would compete for the cron's limited batch. Park them as
  // "already checked, look again tomorrow" so each test below sees only the orders it creates.
  const parkEverythingElse = (keepIds) =>
    wp.php(`
    global $wpdb;
    $t = HCP_Queue::table();
    $keep = array( ${keepIds.join(',') || '0'} );
    $rows = $wpdb->get_col( "SELECT order_id FROM {$t}" );
    foreach ( $rows as $id ) {
      if ( in_array( (int) $id, $keep, true ) ) { continue; }
      $wpdb->query( $wpdb->prepare( "UPDATE {$t} SET next_check = %d WHERE order_id = %d", time() + 86400, $id ) );
    }
    return count( $rows );`);
  // Pretend this order's payment was opened `seconds` ago, so it is (or is not yet) due a look.
  const ageOrder = (id, seconds) =>
    wp.php(`
    global $wpdb;
    $t = HCP_Queue::table();
    $wpdb->query( $wpdb->prepare( "UPDATE {$t} SET queued_at = %d, next_check = %d, checks = 0 WHERE order_id = %d", time() - ${seconds}, time() - ${seconds} + HCP_Queue::FIRST_CHECK_AFTER, ${id} ) );
    return true;`);
  const queueRow = (id) =>
    wp.php(`global $wpdb; $t = HCP_Queue::table(); $r = $wpdb->get_row( $wpdb->prepare( "SELECT order_id, checks, next_check FROM {$t} WHERE order_id = %d", ${id} ), ARRAY_A ); return $r ? array( 'checks' => (int) $r['checks'], 'next_check' => (int) $r['next_check'], 'now' => time() ) : null;`);
  const reconcile = () => wp.php(`HCP_Payments::reconcile(); return true;`);
  const gatewayStatusCalls = async () => (await gwCalls('/api/payments/status')).length;

  await test('a paid order nobody told us about is found by the scheduled check; a fresh one is left alone', async () => {
    await gwReset();
    const old = await newOrder();
    await checkout(old.id);
    const oldPi = (await info(old.id)).pi;
    await markPaid(old, oldPi);
    await ageOrder(old.id, 900);

    const fresh = await newOrder();
    await checkout(fresh.id);
    const freshPi = (await info(fresh.id)).pi;
    await markPaid(fresh, freshPi);

    await parkEverythingElse([old.id, fresh.id]);
    await reconcile();
    const a = await info(old.id);
    const b = await info(fresh.id);
    eq(a.status, 'processing', 'the old one is recorded');
    has(a.notes, 'reconciliation');
    eq(b.status, 'pending', 'one under five minutes old may still be mid-payment');
  });

  await test('an order that is still unpaid is checked less and less often, not on every run', async () => {
    await gwReset();
    const o = await newOrder();
    await checkout(o.id);
    await ageOrder(o.id, 900);
    await parkEverythingElse([o.id]);

    const before = await gatewayStatusCalls();
    await reconcile();
    const afterFirst = await gatewayStatusCalls();
    eq(afterFirst - before, 1, 'looked at it once');
    const row = await queueRow(o.id);
    eq(row.checks, 1);
    ok(row.next_check >= row.now + 800, 'told to wait roughly 15 minutes');

    await reconcile();
    eq((await gatewayStatusCalls()) - afterFirst, 0, 'the next run leaves it alone while it waits');
  });

  await test('a pile of abandoned checkouts cannot hide a paid order: every order is reached within two runs', async () => {
    await gwReset();
    const abandoned = [];
    for (let i = 0; i < 27; i++) {
      const o = await newOrder();
      await checkout(o.id);
      await ageOrder(o.id, 600 + i * 5); // abandoned: still requires_payment_method
      abandoned.push(o.id);
    }
    const paid = await newOrder();
    await checkout(paid.id);
    const paidPi = (await info(paid.id)).pi;
    await markPaid(paid, paidPi);
    await ageOrder(paid.id, 3 * 3600); // the OLDEST of all of them: the old design starved exactly this case

    await parkEverythingElse([...abandoned, paid.id]);
    await reconcile(); // checks the 25 newest abandoned ones
    await reconcile(); // the rest, including the paid one
    eq((await info(paid.id)).status, 'processing', 'the paid order was reached');
  });

  await test('when the gateway is down, the run gives up early and does not hold the orders back', async () => {
    await gwReset();
    const orders = [];
    for (let i = 0; i < 6; i++) {
      const o = await newOrder();
      await checkout(o.id);
      await ageOrder(o.id, 600 + i);
      orders.push(o.id);
    }
    await parkEverythingElse(orders);
    await gwFailNext(100); // every status call answers 503
    const before = await gatewayStatusCalls();
    await reconcile();
    const made = (await gatewayStatusCalls()) - before;
    eq(made, 3, 'stopped after three failures instead of hammering the gateway');
    eq((await queueRow(orders[0])).checks, 0, 'an outage is not counted against the order');
    await gwFailNext(0);
  });

  await test('a verified order leaves the queue, and a refunded/held one is dropped by the next run', async () => {
    await gwReset();
    const o = await newOrder();
    await checkout(o.id);
    ok(await queueRow(o.id), 'queued when its payment was opened');
    const { pi } = await info(o.id);
    await markPaid(o, pi);
    await confirmPage(o);
    eq(await queueRow(o.id), null, 'removed once finalized');

    const held = await newOrder();
    await checkout(held.id);
    await ageOrder(held.id, 900);
    await setStatus(held.id, 'on-hold');
    await parkEverythingElse([held.id]);
    await reconcile();
    eq(await queueRow(held.id), null, 'an order that needs a person is no longer re-checked');
  });

  await test('an install made before the queue existed upgrades itself and creates the table', async () => {
    const r = await wp.php(`
    global $wpdb;
    HCP_Queue::uninstall();
    update_option( 'hcp_db_version', '1' );
    HCP_Claims::maybe_install();
    return array(
      'version' => get_option( 'hcp_db_version' ),
      'table'   => (bool) $wpdb->get_var( "SELECT name FROM sqlite_master WHERE type='table' AND name='" . HCP_Queue::table() . "'" ),
    );`);
    eq(r, { version: '2', table: true });
  });

  // -------------------------------------------------------------------------------------------
  section('Admin and settings');
  await test('the settings screen reports the connection, test mode, and a bad secret', async () => {
    const r = await wp.php(`
    $g = new HCP_Gateway();
    $good = $g->generate_connection_status_html( 'connection', array( 'title' => 'Connection' ) );
    $s = get_option( 'woocommerce_hosted_card_settings' );
    update_option( 'woocommerce_hosted_card_settings', array_merge( $s, array( 'api_secret' => str_repeat( 'z', 64 ) ) ) );
    delete_transient( 'hcp_ping_' . md5( $s['api_base_url'] . str_repeat( 'z', 64 ) ) );
    $bad = $g->generate_connection_status_html( 'connection', array( 'title' => 'Connection' ) );
    update_option( 'woocommerce_hosted_card_settings', $s );
    return array( 'good' => wp_strip_all_tags( $good ), 'bad' => wp_strip_all_tags( $bad ) );`);
    ok(/Connected to the gateway/.test(r.good) && /TEST mode/.test(r.good), r.good);
    ok(/rejected the shared secret/.test(r.bad), r.bad);
  });

  await test('the gateway URL and secret are validated', async () => {
    const r = await wp.php(`
    $g = new HCP_Gateway();
    return array(
      'https'     => $g->validate_api_base_url_field( 'api_base_url', 'https://gateway.example.com/' ),
      'local'     => $g->validate_api_base_url_field( 'api_base_url', 'http://127.0.0.1:4010' ),
      'plain'     => $g->validate_api_base_url_field( 'api_base_url', 'http://example.com' ),
      'junk'      => $g->validate_api_base_url_field( 'api_base_url', 'not a url' ),
      'secret_ok' => strlen( $g->validate_api_secret_field( 'api_secret', str_repeat( 'a', 40 ) ) ),
      'secret_bad'=> $g->validate_api_secret_field( 'api_secret', 'short' ) === (string) $g->get_option( 'api_secret' ),
    );`);
    eq(r.https, 'https://gateway.example.com');
    eq(r.local, 'http://127.0.0.1:4010');
    eq(r.plain, 'http://127.0.0.1:4010', 'plain http to a real host is refused (previous value kept)');
    eq(r.junk, 'http://127.0.0.1:4010', 'junk is refused (previous value kept)');
    eq(r.secret_ok, 40);
    eq(r.secret_bad, true);
  });

  await test('the block checkout integration registers the payment method', async () => {
    const r = await wp.php(`
    if ( ! class_exists( '\\\\Automattic\\\\WooCommerce\\\\Blocks\\\\Package' ) ) { return array( 'blocks' => false ); }
    $registry = \\Automattic\\WooCommerce\\Blocks\\Package::container()->get( \\Automattic\\WooCommerce\\Blocks\\Payments\\PaymentMethodRegistry::class );
    $registered = $registry->get_all_registered();
    return array( 'blocks' => true, 'registered' => isset( $registered['hosted_card'] ), 'active' => isset( $registered['hosted_card'] ) ? $registered['hosted_card']->is_active() : null );`);
    if (!r.blocks) {
      console.log('      (WooCommerce Blocks not loaded in this rig; skipped)');
      return;
    }
    eq(r.registered, true);
    eq(r.active, true);
  });

  await test('blocks.js and thankyou.js are valid JavaScript', async () => {
    const { spawnSync } = await import('node:child_process');
    for (const f of ['assets/js/blocks.js', 'assets/js/thankyou.js']) {
      const res = spawnSync(process.execPath, ['--check', path.join(PLUGIN, f)], { encoding: 'utf8' });
      eq(res.status, 0, `${f}: ${res.stderr}`);
    }
  });

  // -------------------------------------------------------------------------------------------
  section('Affiliates: Affiliatly\'s own plugin code, driven by a real checkout');

  /** A genuine checkout as a shopper who arrived through an affiliate link (classic or block, per the rig). */
  async function shopperCheckout(affiliateId = 7) {
    const r = await placeOrder({ SITE, php: wp.php, affiliateId });
    return { orderId: r.orderId, pi: r.pi, redirect: r.redirect };
  }

  const affiliatly = () => probe('affiliatly');
  const statusCalls = async (orderId) => (await affiliatly()).filter((c) => c.mode === 'order_status' && String(c.order) === String(orderId)).map((c) => c.status);

  await gwReset();
  await resetProbe();
  await wp.php(`require_once ABSPATH . 'wp-admin/includes/plugin.php'; activate_plugin( 'affiliatly/affiliatly.php' ); return is_plugin_active( 'affiliatly/affiliatly.php' );`);

  await test('Affiliatly is active and the checkout works with it', async () => {
    const r = await shopperCheckout(7);
    ok(r.redirect.startsWith(`${GW}/pay?pi=`), `redirect ${r.redirect}`);
    const calls = await affiliatly();
    const mark = calls.find((c) => c.mode === 'mark_php' && String(c.order) === String(r.orderId));
    ok(mark, 'Affiliatly registered the sale when the order was created');
    eq(String(mark.aff_uid), '7', 'attributed to the affiliate from the visitor cookie');
    eq(mark.client_email, 'ada.sandbox@example.com');
    const seq = await statusCalls(r.orderId);
    eq(seq[0], '2', 'registered as incomplete first: no commission yet');
    ok(!seq.includes('1'), 'and nothing has marked it paid');
  });

  await test('payment verified -> unpaid (0); completed -> paid (1): commission only follows a real, verified payment', async () => {
    await gwReset();
    await resetProbe();
    const r = await shopperCheckout(7);
    const baseline = await statusCalls(r.orderId);

    // A webhook for a payment that did not happen must not move the referral.
    await gwPingShop(r.orderId, 'succeeded');
    eq(await statusCalls(r.orderId), baseline, 'an unverified ping changes nothing at Affiliatly');

    const order = { id: r.orderId, total: 20 };
    await markPaid(order, r.pi);
    await gwPingShop(r.orderId, 'succeeded');
    eq((await statusCalls(r.orderId)).slice(baseline.length), ['0'], 'verified payment: processing = unpaid');
    eq(await hookCount(r.orderId, 'woocommerce_order_status_processing'), 1);

    const afterPayment = await statusCalls(r.orderId);
    await gwPingShop(r.orderId, 'succeeded');
    await confirmPage({ id: r.orderId, key: (await info(r.orderId)).key });
    eq(await statusCalls(r.orderId), afterPayment, 'repeat pings and checks send nothing more: no double commission events');

    await setStatus(r.orderId, 'completed');
    eq((await statusCalls(r.orderId)).slice(afterPayment.length), ['1'], 'completed = paid, driven by the merchant as usual');
  });

  await test('a cancelled order that is then paid goes cancelled (3) -> unpaid (0), so the referral is revived', async () => {
    await gwReset();
    await resetProbe();
    const r = await shopperCheckout(7);
    const baseline = await statusCalls(r.orderId);
    await setStatus(r.orderId, 'cancelled');
    await markPaid({ id: r.orderId, total: 20 }, r.pi);
    await gwPingShop(r.orderId, 'succeeded');
    eq((await statusCalls(r.orderId)).slice(baseline.length), ['3', '0']);
    const s = await info(r.orderId);
    eq(s.status, 'processing');
    has(s.notes, 'Affiliate tracking is active');
  });

  await test('a full refund from Stripe: the status goes to refunded (4) and the refund is recorded', async () => {
    await gwReset();
    await resetProbe();
    const r = await shopperCheckout(7);
    await markPaid({ id: r.orderId, total: 20 }, r.pi);
    await gwPingShop(r.orderId, 'succeeded');
    await gwSet(r.pi, { amountRefunded: 2000 });
    await gwPingShop(r.orderId, 'refunded');
    const calls = await statusCalls(r.orderId);
    eq(calls[calls.length - 1], '4', 'Affiliatly is told the order was refunded');
    eq((await info(r.orderId)).status, 'refunded');
  });

  await test('a partial refund in Stripe is only noted, with exact instructions; recording it in WooCommerce adjusts the commission', async () => {
    await gwReset();
    await resetProbe();
    const r = await shopperCheckout(7);
    await markPaid({ id: r.orderId, total: 20 }, r.pi);
    await gwPingShop(r.orderId, 'succeeded');
    await gwSet(r.pi, { amountRefunded: 500 });
    await gwPingShop(r.orderId, 'refunded');

    let s = await info(r.orderId);
    eq(s.status, 'processing');
    has(s.notes, 'Affiliate tracking is active');
    has(s.notes, 'Refund manually');
    ok(!(await affiliatly()).some((c) => c.mode === 'price_update'), 'nothing is sent to Affiliatly until a person records the refund');

    // The person follows the note.
    await wp.php(`wc_create_refund( array( 'amount' => 5, 'order_id' => ${r.orderId}, 'reason' => 'Partial refund recorded by admin' ) ); return true;`);
    const update = (await affiliatly()).find((c) => c.mode === 'price_update');
    ok(update, 'Affiliatly now receives the refund');
    const data = JSON.parse(update.data);
    eq(Number(data.refunds_total), 5);
  });

  await wp.php(`deactivate_plugins( 'affiliatly/affiliatly.php' ); return true;`);

  // -------------------------------------------------------------------------------------------
  section('Uninstall');
  await test('deleting the plugin removes its own data and leaves orders alone', async () => {
    const order = await newOrder();
    await checkout(order.id);
    // Uninstalling is destructive, so remember the settings and put everything back afterwards:
    // the persistent rig must still work for the next run.
    const saved = await wp.php(`return get_option( 'woocommerce_hosted_card_settings' );`);
    try {
      const r = await wp.php(`
      define( 'WP_UNINSTALL_PLUGIN', 'hosted-card-payments/hosted-card-payments.php' );
      include '/wordpress/wp-content/plugins/hosted-card-payments/uninstall.php';
      global $wpdb;
      $t = $wpdb->prefix . 'hcp_claims';
      return array(
        'table'    => (bool) $wpdb->get_var( "SELECT name FROM sqlite_master WHERE type='table' AND name='" . $t . "'" ),
        'queue'    => (bool) $wpdb->get_var( "SELECT name FROM sqlite_master WHERE type='table' AND name='" . $wpdb->prefix . "hcp_queue'" ),
        'settings' => get_option( 'woocommerce_hosted_card_settings', 'gone' ),
        'cron'     => (bool) wp_next_scheduled( 'hcp_reconcile' ),
        'order'    => (bool) wc_get_order( ${order.id} ),
      );`);
      eq(r.table, false);
      eq(r.queue, false);
      eq(r.settings, 'gone');
      eq(r.cron, false);
      eq(r.order, true, 'the order is untouched');
    } finally {
      await wp.php(`
      update_option( 'woocommerce_hosted_card_settings', json_decode( ${JSON.stringify(JSON.stringify(saved))}, true ) );
      HCP_Claims::install();
      if ( ! wp_next_scheduled( 'hcp_reconcile' ) ) { wp_schedule_event( time() + 300, 'hcp_every_fifteen_minutes', 'hcp_reconcile' ); }
      return true;`);
    }
  });
} finally {
  await wp.close();
  await gateway.close();
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) {
  console.log('\nFailures:');
  for (const f of failures) console.log(` - ${f.name}\n     ${f.message}`);
  process.exit(1);
}
process.exit(0);
