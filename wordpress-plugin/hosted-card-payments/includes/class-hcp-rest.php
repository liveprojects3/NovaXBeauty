<?php
/**
 * REST routes.
 *
 *   POST /wp-json/hosted-card/v1/webhook   The gateway's ping. Authenticated with the shared secret.
 *                                         The body only names an order; it is never the verdict.
 *   POST /wp-json/hosted-card/v1/confirm   The customer's confirmation page asking "was I paid?".
 *                                         Authorised by the order key (the same capability
 *                                         WooCommerce's own thank-you page uses).
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Rest {

	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register' ) );
	}

	public static function register() {
		register_rest_route(
			HCP_REST_NS,
			'/webhook',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'webhook' ),
				'permission_callback' => array( __CLASS__, 'authorize_webhook' ),
			)
		);

		register_rest_route(
			HCP_REST_NS,
			'/confirm',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'confirm' ),
				'permission_callback' => '__return_true', // The order key is the credential.
				'args'                => array(
					'order_id'  => array(
						'required'          => true,
						'sanitize_callback' => 'absint',
					),
					'order_key' => array(
						'required'          => true,
						'sanitize_callback' => 'sanitize_text_field',
					),
				),
			)
		);
	}

	// -----------------------------------------------------------------------------------------
	// Webhook (gateway -> shop)
	// -----------------------------------------------------------------------------------------

	/**
	 * The shared secret arrives as `Authorization: Bearer <secret>`. Some hosts strip that header
	 * before PHP sees it, so the same secret is also accepted in `X-Payment-Gateway-Secret`.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return true|WP_Error
	 */
	public static function authorize_webhook( $request ) {
		$settings = get_option( 'woocommerce_' . HCP_GATEWAY_ID . '_settings', array() );
		$secret   = is_array( $settings ) && isset( $settings['api_secret'] ) ? trim( (string) $settings['api_secret'] ) : '';

		if ( strlen( $secret ) < 32 ) {
			return new WP_Error( 'hcp_not_configured', 'Not configured.', array( 'status' => 503 ) );
		}

		$supplied = (string) $request->get_header( 'authorization' );
		if ( 0 === stripos( $supplied, 'Bearer ' ) ) {
			$supplied = substr( $supplied, 7 );
		} else {
			$supplied = (string) $request->get_header( 'x_payment_gateway_secret' );
		}

		if ( '' === $supplied || ! hash_equals( $secret, trim( $supplied ) ) ) {
			return new WP_Error( 'hcp_unauthorized', 'Unauthorized.', array( 'status' => 401 ) );
		}
		return true;
	}

	/**
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public static function webhook( $request ) {
		$params     = $request->get_json_params();
		$order_id   = is_array( $params ) && isset( $params['orderId'] ) ? absint( $params['orderId'] ) : 0;
		$event_type = is_array( $params ) && isset( $params['eventType'] ) ? sanitize_key( $params['eventType'] ) : '';

		if ( ! $order_id || '' === $event_type ) {
			return new WP_REST_Response( array( 'error' => 'Missing orderId or eventType.' ), 400 );
		}

		$order = wc_get_order( $order_id );
		if ( ! $order || HCP_GATEWAY_ID !== $order->get_payment_method() ) {
			// Not one of ours (or deleted). Retrying cannot help, so this is a clean 200.
			return new WP_REST_Response( array( 'handled' => false, 'reason' => 'not a hosted-card order' ), 200 );
		}

		HCP_Log::debug( sprintf( 'Webhook %s for order %d', $event_type, $order_id ) );

		switch ( $event_type ) {
			case 'succeeded':
				$result = HCP_Payments::sync_order( $order, 'webhook' );
				if ( ! empty( $result['retry'] ) ) {
					// A transient problem (gateway unreachable, lock busy): ask for redelivery.
					return new WP_REST_Response( array( 'error' => $result['message'] ), 500 );
				}
				return new WP_REST_Response( array( 'handled' => true, 'state' => $result['state'] ), 200 );

			case 'failed':
				$result = HCP_Payments::handle_failed( $order );
				return new WP_REST_Response( array( 'handled' => true, 'state' => $result['state'] ), 200 );

			case 'refunded':
				$result = HCP_Payments::sync_refund( $order );
				if ( ! empty( $result['error'] ) ) {
					return new WP_REST_Response( array( 'error' => $result['error'] ), 500 );
				}
				return new WP_REST_Response( array( 'handled' => true, 'action' => $result['action'] ), 200 );
		}

		return new WP_REST_Response( array( 'error' => 'Unknown eventType.' ), 400 );
	}

	// -----------------------------------------------------------------------------------------
	// Confirm (customer's thank-you page -> shop -> gateway)
	// -----------------------------------------------------------------------------------------

	/**
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public static function confirm( $request ) {
		$order_id = absint( $request->get_param( 'order_id' ) );
		$key      = (string) $request->get_param( 'order_key' );
		$order    = $order_id ? wc_get_order( $order_id ) : false;

		if ( ! $order || '' === $key || ! hash_equals( (string) $order->get_order_key(), $key ) || HCP_GATEWAY_ID !== $order->get_payment_method() ) {
			return self::no_store( new WP_REST_Response( array( 'state' => 'invalid' ), 404 ) );
		}

		// A light throttle: the page polls every couple of seconds; this stops anything faster from
		// turning into a stream of calls to the gateway.
		$throttle = 'hcp_c_' . $order_id;
		$cached   = get_transient( $throttle );
		if ( is_array( $cached ) ) {
			return self::no_store( new WP_REST_Response( $cached, 200 ) );
		}

		$result = HCP_Payments::sync_order( $order, 'confirmation page' );

		// Only the state leaves the server. The message is for the logs, not the customer.
		$body = array( 'state' => $result['state'] );
		if ( HCP_Payments::STATE_VERIFIED !== $result['state'] ) {
			set_transient( $throttle, $body, 2 );
		}
		return self::no_store( new WP_REST_Response( $body, 200 ) );
	}

	/**
	 * @param WP_REST_Response $response Response.
	 * @return WP_REST_Response
	 */
	private static function no_store( $response ) {
		$response->header( 'Cache-Control', 'no-store, max-age=0' );
		return $response;
	}
}
