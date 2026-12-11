// Boots a real WordPress + WooCommerce (WordPress Playground, SQLite) with the plugin under test,
// a test probe, and optionally Affiliatly's own plugin code mounted.
import { runCLI } from '@wp-playground/cli';
import AdmZip from 'adm-zip';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const PLUGIN_DIR = path.resolve(here, '../hosted-card-payments');
const CACHE = path.join(here, '.cache');

export const SITE = 'http://127.0.0.1:9400';

/** Affiliatly's real plugin, fetched once from wordpress.org (it is third-party code: never committed). */
async function ensureAffiliatly() {
  const dir = path.join(CACHE, 'affiliatly');
  if (fs.existsSync(path.join(dir, 'affiliatly', 'affiliatly.php'))) return path.join(dir, 'affiliatly');
  fs.mkdirSync(dir, { recursive: true });
  const res = await fetch('https://downloads.wordpress.org/plugin/affiliatly.latest-stable.zip');
  if (!res.ok) throw new Error(`Could not download Affiliatly: HTTP ${res.status}`);
  new AdmZip(Buffer.from(await res.arrayBuffer())).extractAllTo(dir, true);
  return path.join(dir, 'affiliatly');
}

// WooCommerce, the store settings the tests need, one virtual product, and the gateway configured.
function setupPhp({ gatewayUrl, secret, mode }) {
  const prod = mode === 'prod';
  return `<?php
require '/wordpress/wp-load.php';
update_option( 'hcp_test_mode', ${JSON.stringify(mode)} );

update_option( 'woocommerce_store_address', '1 Test Street' );
update_option( 'woocommerce_store_city', 'Testville' );
update_option( 'woocommerce_default_country', 'US:CA' );
update_option( 'woocommerce_store_postcode', '90001' );
update_option( 'woocommerce_currency', 'USD' );
update_option( 'woocommerce_calc_taxes', 'no' );
// "prod" mirrors the live shop: customers must be logged in (guest checkout off).
update_option( 'woocommerce_enable_guest_checkout', ${prod ? "'no'" : "'yes'"} );
update_option( 'woocommerce_enable_signup_and_login_from_checkout', ${prod ? "'yes'" : "'no'"} );
update_option( 'woocommerce_manage_stock', 'yes' );
update_option( 'woocommerce_coming_soon', 'no' );
update_option( 'woocommerce_store_pages_only', 'no' );
// The rig runs on SQLite. WooCommerce's checkout-time stock reservation uses MySQL-only SQL
// (INSERT ... FROM DUAL ... ON DUPLICATE KEY UPDATE), which SQLite cannot run, so it would refuse
// every checkout with "not enough units in stock". Reservations are switched off here only.
update_option( 'woocommerce_hold_stock_minutes', '0' );
update_option( 'permalink_structure', '/%postname%/' );

if ( class_exists( 'WC_Install' ) ) { WC_Install::create_pages(); }
${prod ? `
// Like the live shop: the Checkout BLOCK (the default page) on a classic theme, HPOS order storage
// and a customer account. The PHP lives in a real file to keep namespaces free of escaping.
require '/wordpress/wp-content/plugins/hcp-test-probe/enable-hpos.php';
` : `
// Use the classic shortcode checkout so the tests can drive it over plain HTTP.
$checkout = wc_get_page_id( 'checkout' );
if ( $checkout > 0 ) {
	wp_update_post( array( 'ID' => $checkout, 'post_content' => '[woocommerce_checkout]' ) );
}
$cart = wc_get_page_id( 'cart' );
if ( $cart > 0 ) {
	wp_update_post( array( 'ID' => $cart, 'post_content' => '[woocommerce_cart]' ) );
}
`}
$checkout = wc_get_page_id( 'checkout' );
flush_rewrite_rules();

$product = new WC_Product_Simple();
$product->set_name( 'Test Product' );
$product->set_regular_price( '20.00' );
$product->set_virtual( true ); // no shipping to configure
$product->set_manage_stock( true );
$product->set_stock_quantity( 100 );
$product->set_status( 'publish' );
$product_id = $product->save();
update_option( 'hcp_test_product_id', $product_id );

update_option( 'woocommerce_hosted_card_settings', array(
	'enabled'      => 'yes',
	'title'        => 'Credit / Debit Card',
	'description'  => 'Pay securely by card.',
	'api_base_url' => ${JSON.stringify(gatewayUrl)},
	'api_secret'   => ${JSON.stringify(secret)},
	'send_receipt' => 'no',
	'debug'        => 'yes',
) );

echo json_encode( array( 'product_id' => $product_id, 'wc' => WC()->version, 'checkout_id' => $checkout, 'hpos' => function_exists( 'hcp_test_hpos_enabled' ) ? hcp_test_hpos_enabled() : false ) );
`;
}

/** mode: 'legacy' (classic shortcode checkout, guest, posts storage) or 'prod' (mirrors the live shop). */
export async function bootWordPress({ gatewayUrl, secret, withAffiliatly = false, port = 9400, mode = 'legacy' }) {
  const mounts = [
    { hostPath: PLUGIN_DIR, vfsPath: '/wordpress/wp-content/plugins/hosted-card-payments' },
    { hostPath: path.join(here, 'probe'), vfsPath: '/wordpress/wp-content/plugins/hcp-test-probe' },
  ];
  if (withAffiliatly) {
    mounts.push({ hostPath: await ensureAffiliatly(), vfsPath: '/wordpress/wp-content/plugins/affiliatly' });
  }

  const steps = [
    ...(mode === 'prod' ? [{ step: 'installTheme', themeData: { resource: 'wordpress.org/themes', slug: 'hello-elementor' }, options: { activate: true } }] : []),
    { step: 'installPlugin', pluginData: { resource: 'wordpress.org/plugins', slug: 'woocommerce' }, options: { activate: true } },
    { step: 'runPHP', code: setupPhp({ gatewayUrl, secret, mode }) },
    { step: 'activatePlugin', pluginPath: 'hosted-card-payments/hosted-card-payments.php' },
    { step: 'activatePlugin', pluginPath: 'hcp-test-probe/hcp-test-probe.php' },
  ];
  if (withAffiliatly) {
    steps.push({
      step: 'runPHP',
      code: `<?php require '/wordpress/wp-load.php';
update_option( 'affiliatly_admin_code', 'AF-TEST' );
update_option( 'affiliatly_security_hash', 'testhash' );`,
    });
  }

  const server = await runCLI({
    command: 'server',
    port,
    verbosity: 'quiet',
    blueprint: {
      landingPage: '/',
      preferredVersions: { php: '8.3', wp: 'latest' },
      features: { networking: true },
      steps,
    },
    mount: mounts,
    workers: 4,
  });

  /** Runs PHP inside the WordPress site. The snippet `return`s a value, which comes back as JSON. */
  async function php(body) {
    const res = await server.playground.run({
      code: `<?php
require '/wordpress/wp-load.php';
if ( function_exists( 'wc_load_cart' ) ) { wc_load_cart(); }
try {
  $__hcp = ( function () {
${body}
  } )();
  echo "@@HCP@@" . json_encode( $__hcp ) . "@@END@@";
} catch ( \Throwable $e ) {
  echo "@@HCP@@" . json_encode( array( '__error' => $e->getMessage(), '__at' => $e->getFile() . ':' . $e->getLine() ) ) . "@@END@@";
}
`,
    });
    const m = res.text.match(/@@HCP@@([\s\S]*?)@@END@@/);
    if (!m) throw new Error(`PHP produced no result:
${res.text.slice(0, 2500)}
${res.errors ?? ''}`);
    const value = JSON.parse(m[1]);
    if (value && value.__error) throw new Error(`PHP error: ${value.__error} at ${value.__at}`);
    return value;
  }

  return { server, php, url: server.serverUrl || SITE, close: () => server[Symbol.asyncDispose]() };
}
