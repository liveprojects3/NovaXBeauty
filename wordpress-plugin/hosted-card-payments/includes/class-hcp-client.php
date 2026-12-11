<?php
/**
 * Server-to-server client for the payment gateway.
 *
 * Every call is authenticated with the shared secret. Redirects are never followed, so the secret
 * cannot be forwarded to a different host. Each method returns a normalised array:
 *
 *   array( 'ok' => bool, 'code' => int (HTTP status, 0 if the request never completed),
 *          'error' => string, 'data' => array|null )
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Client {

	/** @var string */
	private $base;

	/** @var string */
	private $secret;

	/**
	 * @param string $base   Gateway base URL, no trailing slash.
	 * @param string $secret Shared secret.
	 */
	public function __construct( $base, $secret ) {
		$this->base   = untrailingslashit( trim( (string) $base ) );
		$this->secret = trim( (string) $secret );
	}

	/**
	 * Builds a client from the saved gateway settings.
	 *
	 * @return HCP_Client
	 */
	public static function from_settings() {
		$settings = get_option( 'woocommerce_' . HCP_GATEWAY_ID . '_settings', array() );
		$settings = is_array( $settings ) ? $settings : array();
		return new self(
			isset( $settings['api_base_url'] ) ? $settings['api_base_url'] : '',
			isset( $settings['api_secret'] ) ? $settings['api_secret'] : ''
		);
	}

	/**
	 * @return bool
	 */
	public function is_configured() {
		return '' !== $this->base && strlen( $this->secret ) >= 32;
	}

	/**
	 * The hosted payment page for a PaymentIntent.
	 *
	 * @param string $payment_intent_id PaymentIntent id.
	 * @return string
	 */
	public function pay_url( $payment_intent_id ) {
		return $this->base . '/pay?pi=' . rawurlencode( $payment_intent_id );
	}

	/**
	 * Opens a payment for an order.
	 *
	 * @param array $payload orderId, orderNumber, amount, currency, returnUrl, customerEmail?, description?.
	 * @return array
	 */
	public function create( array $payload ) {
		return $this->request( '/api/payments/create', $payload, 25 );
	}

	/**
	 * The real, current state of a payment, read straight from Stripe by the gateway.
	 *
	 * @param string $payment_intent_id PaymentIntent id.
	 * @return array
	 */
	public function status( $payment_intent_id ) {
		return $this->request( '/api/payments/status', array( 'paymentIntentId' => $payment_intent_id ), 20 );
	}

	/**
	 * Abandons a still-payable PaymentIntent. A 409 means it has moved on (most likely it was paid).
	 *
	 * @param string $payment_intent_id PaymentIntent id.
	 * @return array
	 */
	public function cancel( $payment_intent_id ) {
		return $this->request( '/api/payments/cancel', array( 'paymentIntentId' => $payment_intent_id ), 20 );
	}

	/**
	 * Checks the secret and reports which Stripe mode the gateway is in.
	 *
	 * @return array
	 */
	public function ping() {
		return $this->request( '/api/payments/ping', new stdClass(), 10 );
	}

	/**
	 * @param string          $path    Path on the gateway.
	 * @param array|\stdClass $body    JSON body.
	 * @param int             $timeout Seconds.
	 * @return array
	 */
	private function request( $path, $body, $timeout ) {
		if ( ! $this->is_configured() ) {
			return array(
				'ok'    => false,
				'code'  => 0,
				'error' => 'The payment gateway URL and secret are not configured.',
				'data'  => null,
			);
		}

		$url = $this->base . $path;
		HCP_Log::debug( 'POST ' . $url );

		$response = wp_remote_post(
			$url,
			array(
				'timeout'     => $timeout,
				'redirection' => 0,
				'headers'     => array(
					'Authorization' => 'Bearer ' . $this->secret,
					'Content-Type'  => 'application/json',
					'Accept'        => 'application/json',
				),
				'body'        => wp_json_encode( $body ),
				'data_format' => 'body',
			)
		);

		if ( is_wp_error( $response ) ) {
			HCP_Log::error( 'Request to ' . $path . ' failed: ' . $response->get_error_message() );
			return array(
				'ok'    => false,
				'code'  => 0,
				'error' => $response->get_error_message(),
				'data'  => null,
			);
		}

		$code = (int) wp_remote_retrieve_response_code( $response );
		$data = json_decode( wp_remote_retrieve_body( $response ), true );
		$ok   = $code >= 200 && $code < 300 && is_array( $data );

		if ( $ok ) {
			HCP_Log::debug( $path . ' -> HTTP ' . $code );
			return array(
				'ok'    => true,
				'code'  => $code,
				'error' => '',
				'data'  => $data,
			);
		}

		if ( $code >= 300 && $code < 400 ) {
			$error = sprintf(
				'The gateway URL redirects (HTTP %d). Use its final address in the settings; the secret is never sent through a redirect.',
				$code
			);
		} elseif ( is_array( $data ) && ! empty( $data['error'] ) ) {
			$error = (string) $data['error'];
		} else {
			$error = 'HTTP ' . $code;
		}

		// A 409 from /cancel carries useful data (the payment's real status), so keep it.
		HCP_Log::error( $path . ' -> HTTP ' . $code . ': ' . $error );
		return array(
			'ok'    => false,
			'code'  => $code,
			'error' => $error,
			'data'  => is_array( $data ) ? $data : null,
		);
	}
}
