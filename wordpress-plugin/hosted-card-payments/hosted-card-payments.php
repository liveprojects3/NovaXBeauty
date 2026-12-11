<?php
/**
 * Plugin Name:       Hosted Card Payments for WooCommerce
 * Description:       Take card payments on a secure hosted payment page. An order is only marked paid after the payment has been verified directly with the gateway, never from a redirect or a webhook alone.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Requires Plugins:  woocommerce
 * Author:            Hosted Card Payments
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       hosted-card-payments
 * WC requires at least: 7.0
 * WC tested up to:   10.0
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

define( 'HCP_VERSION', '1.0.0' );
define( 'HCP_FILE', __FILE__ );
define( 'HCP_PATH', plugin_dir_path( __FILE__ ) );
define( 'HCP_URL', plugin_dir_url( __FILE__ ) );
define( 'HCP_GATEWAY_ID', 'hosted_card' );
define( 'HCP_REST_NS', 'hosted-card/v1' );

// These do not extend any WooCommerce class, so they can load right away. The gateway class and
// the blocks integration load later, once WooCommerce is known to be there.
require_once HCP_PATH . 'includes/class-hcp-money.php';
require_once HCP_PATH . 'includes/class-hcp-log.php';
require_once HCP_PATH . 'includes/class-hcp-client.php';
require_once HCP_PATH . 'includes/class-hcp-queue.php';
require_once HCP_PATH . 'includes/class-hcp-claims.php';
require_once HCP_PATH . 'includes/class-hcp-payments.php';
require_once HCP_PATH . 'includes/class-hcp-rest.php';
require_once HCP_PATH . 'includes/class-hcp-thankyou.php';
require_once HCP_PATH . 'includes/class-hcp-admin.php';

// Declare compatibility with High-Performance Order Storage and the block checkout.
add_action(
	'before_woocommerce_init',
	function () {
		if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', HCP_FILE, true );
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'cart_checkout_blocks', HCP_FILE, true );
		}
	}
);

register_activation_hook( __FILE__, 'hcp_activate' );
register_deactivation_hook( __FILE__, 'hcp_deactivate' );

function hcp_activate() {
	HCP_Claims::install();
	if ( ! wp_next_scheduled( 'hcp_reconcile' ) ) {
		wp_schedule_event( time() + 5 * MINUTE_IN_SECONDS, 'hcp_every_fifteen_minutes', 'hcp_reconcile' );
	}
}

function hcp_deactivate() {
	wp_clear_scheduled_hook( 'hcp_reconcile' );
}

// The safety net runs every fifteen minutes.
add_filter(
	'cron_schedules',
	function ( $schedules ) {
		$schedules['hcp_every_fifteen_minutes'] = array(
			'interval' => 15 * MINUTE_IN_SECONDS,
			'display'  => __( 'Every 15 minutes', 'hosted-card-payments' ),
		);
		return $schedules;
	}
);
add_action( 'hcp_reconcile', array( 'HCP_Payments', 'reconcile' ) );

add_action( 'plugins_loaded', 'hcp_bootstrap', 11 );

function hcp_bootstrap() {
	if ( ! class_exists( 'WooCommerce' ) || ! class_exists( 'WC_Payment_Gateway' ) ) {
		add_action( 'admin_notices', 'hcp_missing_woocommerce_notice' );
		return;
	}

	require_once HCP_PATH . 'includes/class-hcp-gateway.php';

	HCP_Claims::maybe_install();
	if ( ! wp_next_scheduled( 'hcp_reconcile' ) ) {
		wp_schedule_event( time() + 5 * MINUTE_IN_SECONDS, 'hcp_every_fifteen_minutes', 'hcp_reconcile' );
	}

	HCP_Rest::init();
	HCP_Thankyou::init();
	HCP_Admin::init();

	add_filter( 'wp_headers', 'hcp_checkout_no_referrer_header' );
	add_action( 'wp_head', 'hcp_checkout_no_referrer_meta', 1 );

	add_filter(
		'woocommerce_payment_gateways',
		function ( $gateways ) {
			$gateways[] = 'HCP_Gateway';
			return $gateways;
		}
	);

	add_filter(
		'plugin_action_links_' . plugin_basename( HCP_FILE ),
		function ( $links ) {
			$url = admin_url( 'admin.php?page=wc-settings&tab=checkout&section=' . HCP_GATEWAY_ID );
			array_unshift( $links, '<a href="' . esc_url( $url ) . '">' . esc_html__( 'Settings', 'hosted-card-payments' ) . '</a>' );
			return $links;
		}
	);

	// Show the payment method on the block-based checkout. The hook may already have fired.
	if ( did_action( 'woocommerce_blocks_loaded' ) ) {
		hcp_register_blocks();
	} else {
		add_action( 'woocommerce_blocks_loaded', 'hcp_register_blocks' );
	}
}

function hcp_register_blocks() {
	if ( ! class_exists( '\Automattic\WooCommerce\Blocks\Payments\Integrations\AbstractPaymentMethodType' ) ) {
		return;
	}
	require_once HCP_PATH . 'includes/class-hcp-blocks.php';
	add_action(
		'woocommerce_blocks_payment_method_type_registration',
		function ( $registry ) {
			$registry->register( new HCP_Blocks_Support() );
		}
	);
}

function hcp_missing_woocommerce_notice() {
	echo '<div class="notice notice-error"><p>' . esc_html__( 'Hosted Card Payments Gateway needs WooCommerce to be installed and active.', 'hosted-card-payments' ) . '</p></div>';
}

function hcp_is_checkout_pay_page() {
	if ( ! function_exists( 'is_checkout' ) || ! is_checkout() ) {
		return false;
	}
	if ( function_exists( 'is_wc_endpoint_url' ) && is_wc_endpoint_url( 'order-received' ) ) {
		return false;
	}
	return true;
}

function hcp_checkout_no_referrer_header( $headers ) {
	if ( hcp_is_checkout_pay_page() ) {
		$headers['Referrer-Policy'] = 'no-referrer';
	}
	return $headers;
}

function hcp_checkout_no_referrer_meta() {
	if ( hcp_is_checkout_pay_page() ) {
		echo '<meta name="referrer" content="no-referrer">' . "\n";
	}
}
