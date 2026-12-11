// Boots the rig once and checks the basics: every PHP file parses, WooCommerce is up, the plugin
// is active, the gateway shows up as a payment method, and the settings screen can reach the
// (fake) gateway.
import { bootWordPress } from './boot.mjs';
import { SECRET, startFakeGateway } from './fake-gateway.mjs';

const t0 = Date.now();
const gateway = await startFakeGateway({
  port: 4010,
  shopWebhookUrl: 'http://127.0.0.1:9400/wp-json/hosted-card/v1/webhook',
  allowedOrigin: 'http://127.0.0.1:9400',
});
console.log('fake gateway up');

const wp = await bootWordPress({ gatewayUrl: 'http://127.0.0.1:4010', secret: SECRET });
console.log(`WordPress up at ${wp.url} (${Math.round((Date.now() - t0) / 1000)}s)`);

try {
  const lint = await wp.php(`
$errors = array();
$count  = 0;
$it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( '/wordpress/wp-content/plugins/hosted-card-payments', FilesystemIterator::SKIP_DOTS ) );
foreach ( $it as $f ) {
  if ( substr( (string) $f, -4 ) !== '.php' ) { continue; }
  $count++;
  try { token_get_all( file_get_contents( (string) $f ), TOKEN_PARSE ); }
  catch ( \\ParseError $e ) { $errors[] = basename( (string) $f ) . ' line ' . $e->getLine() . ': ' . $e->getMessage(); }
}
echo json_encode( array( 'files' => $count, 'errors' => $errors ) );`);
  console.log('lint:', JSON.stringify(lint));

  const state = await wp.php(`
$gateways = WC()->payment_gateways()->payment_gateways();
$g = isset( $gateways['hosted_card'] ) ? $gateways['hosted_card'] : null;
echo json_encode( array(
  'wc'            => WC()->version,
  'php'           => PHP_VERSION,
  'plugin_active' => is_plugin_active( 'hosted-card-payments/hosted-card-payments.php' ),
  'gateway_known' => (bool) $g,
  'available'     => $g ? $g->is_available() : null,
  'claims_table'  => (bool) $GLOBALS['wpdb']->get_var( "SHOW TABLES LIKE '" . $GLOBALS['wpdb']->prefix . "hcp_claims'" ) || (bool) $GLOBALS['wpdb']->get_var( "SELECT name FROM sqlite_master WHERE type='table' AND name='" . $GLOBALS['wpdb']->prefix . "hcp_claims'" ),
  'ping'          => HCP_Client::from_settings()->ping(),
  'rest_webhook'  => rest_url( 'hosted-card/v1/webhook' ),
) );`);
  console.log('state:', JSON.stringify(state, null, 1));
} finally {
  await wp.close();
  await gateway.close();
}
