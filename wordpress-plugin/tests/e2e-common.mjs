// Shared plumbing for the Stripe SANDBOX end-to-end scripts (e2e-stripe.mjs, e2e-browser.mjs).
//
// Needs, in this order:
//   1. node rig.mjs                                      (here: test WooCommerce shop on :9400)
//   2. in the repo root, `npm run build`, then the gateway on :3100 with TEST keys from .env.local and
//        STORE_URL=http://127.0.0.1:9400 STORE_WEBHOOK_URL=http://127.0.0.1:9400/wp-json/hosted-card/v1/webhook
//   3. stripe listen --forward-to localhost:3100/api/webhooks/stripe
// Refuses to run against live keys.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { placeOrder } from './shop-checkout.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// The Stripe library is the site's own dependency, one level up.
const Stripe = createRequire(path.join(root, 'package.json'))('stripe');

export const env = Object.fromEntries(
  fs
    .readFileSync(path.join(root, '.env.local'), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]),
);
if (!/^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY || '')) {
  console.error('Refusing to run: STRIPE_SECRET_KEY is not a test-mode key.');
  process.exit(2);
}

export const stripe = new Stripe(env.STRIPE_SECRET_KEY);
export const GATEWAY = 'http://localhost:3100';
export const SITE = 'http://127.0.0.1:9400';
export const SHARED = env.GATEWAY_API_SECRET;
export const STORE_NAME = env.STORE_NAME;

let passed = 0;
let failed = 0;
const failures = [];
export async function step(name, fn) {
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
export function summary() {
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed) {
    for (const f of failures) console.log(` - ${f.name}\n     ${f.message}`);
    process.exitCode = 1;
  }
}
export const eq = (a, b, m = 'values differ') => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
};
export const ok = (c, m = 'assertion failed') => {
  if (!c) throw new Error(m);
};
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function until(label, fn, timeoutMs = 45000, everyMs = 1000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const v = await fn();
    if (v) return v;
    await sleep(everyMs);
  }
  throw new Error(`timed out waiting for: ${label}`);
}

export const php = async (body) => {
  const r = await fetch('http://127.0.0.1:9500/php', { method: 'POST', body: JSON.stringify({ body }) }).then((x) => x.json());
  if (!r.ok) throw new Error(r.error);
  return r.value;
};
export const info = (id) =>
  php(`
  $o = wc_get_order( ${id} );
  $notes = array_map( function ( $n ) { return $n->content; }, wc_get_order_notes( array( 'order_id' => ${id}, 'orderby' => 'date_created', 'order' => 'ASC' ) ) );
  $p = wc_get_product( get_option( 'hcp_test_product_id' ) );
  return array( 'status' => $o->get_status(), 'notes' => array_values( $notes ), 'pi' => (string) $o->get_meta( '_hcp_payment_intent_id' ),
    'stock' => $p->get_stock_quantity(), 'refunded' => (float) $o->get_total_refunded(), 'refunds' => count( $o->get_refunds() ),
    'key' => $o->get_order_key(), 'total' => (float) $o->get_total() );`);
export const countNotes = (notes, s) => notes.filter((n) => n.includes(s)).length;

/** A genuine WooCommerce checkout in whichever configuration the rig is in. */
export async function checkout() {
  const placed = await placeOrder({ SITE, php });
  const order = await info(placed.orderId);
  return { id: placed.orderId, pi: placed.pi, redirect: placed.redirect, key: placed.key, total: order.total, jar: placed.jar };
}

export const confirmPage = async (o) => {
  const r = await fetch(`${SITE}/wp-json/hosted-card/v1/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order_id: o.id, order_key: o.key }) });
  return (await r.json()).state;
};

/** Points the test shop at the real gateway, runs `fn`, then puts the shop back as it was. */
export async function withRealGateway(fn) {
  const original = await php(`return get_option( 'woocommerce_hosted_card_settings' );`);
  await php(`
  $s = get_option( 'woocommerce_hosted_card_settings' );
  $s['api_base_url'] = '${GATEWAY}';
  $s['api_secret']   = ${JSON.stringify(SHARED)};
  update_option( 'woocommerce_hosted_card_settings', $s );
  update_option( 'woocommerce_hold_stock_minutes', '0' );
  return true;`);
  try {
    await fn();
  } finally {
    await php(`update_option( 'woocommerce_hosted_card_settings', json_decode( ${JSON.stringify(JSON.stringify(original))}, true ) ); return true;`);
  }
}
