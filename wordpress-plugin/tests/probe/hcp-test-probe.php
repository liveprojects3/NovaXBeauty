<?php
/**
 * Plugin Name: HCP Test Probe
 * Description: TEST RIG ONLY. Records WooCommerce hook firings, outgoing Affiliatly calls and emails so the end-to-end tests can assert on them. Never ships with the real plugin.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Appends a record. Each record is its own option row, so several PHP workers writing at the same
 * moment can never overwrite each other (a read-modify-write on one option could drop entries and
 * hide a double-fire, which is exactly what these tests exist to catch).
 */
function hcp_probe_log( $key, $entry ) {
	$name = sprintf( 'hcp_probe_%s_%017.6f_%s', $key, microtime( true ), uniqid( '', true ) );
	add_option( $name, $entry, '', 'no' );
}

// Count how many times each lifecycle hook fires for each order: an affiliate plugin hangs
// commissions on exactly these, so "once" is the number that matters.
foreach ( array( 'woocommerce_payment_complete', 'woocommerce_order_status_processing', 'woocommerce_order_status_completed', 'woocommerce_order_status_cancelled', 'woocommerce_order_status_refunded', 'woocommerce_order_status_on-hold' ) as $hook ) {
	add_action(
		$hook,
		function ( $order_id ) use ( $hook ) {
			hcp_probe_log( 'hooks', array( 'hook' => $hook, 'order' => (int) $order_id ) );
		},
		1
	);
}
add_action(
	'woocommerce_order_refunded',
	function ( $order_id, $refund_id ) {
		hcp_probe_log( 'hooks', array( 'hook' => 'woocommerce_order_refunded', 'order' => (int) $order_id ) );
	},
	1,
	2
);
add_action(
	'hcp_payment_verified',
	function ( $order ) {
		hcp_probe_log( 'hooks', array( 'hook' => 'hcp_payment_verified', 'order' => (int) $order->get_id() ) );
	}
);
add_action(
	'hcp_order_reinstated',
	function ( $order ) {
		hcp_probe_log( 'hooks', array( 'hook' => 'hcp_order_reinstated', 'order' => (int) $order->get_id() ) );
	}
);

// Outgoing Affiliatly calls are captured, never sent.
add_filter(
	'pre_http_request',
	function ( $preempt, $args, $url ) {
		if ( false === strpos( $url, 'affiliatly.com' ) ) {
			return $preempt;
		}
		parse_str( isset( $args['body'] ) && is_string( $args['body'] ) ? $args['body'] : '', $fields );
		hcp_probe_log( 'affiliatly', $fields );
		return array(
			'headers'  => array(),
			'body'     => 'ok',
			'response' => array( 'code' => 200, 'message' => 'OK' ),
			'cookies'  => array(),
			'filename' => null,
		);
	},
	10,
	3
);

// Emails are captured, never sent.
add_filter(
	'pre_wp_mail',
	function ( $null, $atts ) {
		hcp_probe_log( 'mail', array( 'to' => $atts['to'], 'subject' => $atts['subject'] ) );
		return true;
	},
	10,
	2
);
