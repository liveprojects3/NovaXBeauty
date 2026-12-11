<?php
/**
 * The WooCommerce payment method.
 *
 * Checkout flow: WooCommerce creates its own pending order; process_payment() asks the gateway to
 * open ONE payment for it (reusing the order's existing one on a retry) and sends the customer to
 * the hosted payment page. Nothing here marks an order paid: only HCP_Payments does, after
 * verifying with the gateway.
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Gateway extends WC_Payment_Gateway {

	/** Stripe's minimum charge, in minor units of a two-decimal currency (50 cents). */
	const MIN_MINOR = 50;

	public function __construct() {
		$this->id                 = HCP_GATEWAY_ID;
		$this->method_title       = __( 'Hosted Card Payments', 'hosted-card-payments' );
		$this->method_description = __( 'Card payments on a secure hosted payment page. Orders are only marked paid after the payment has been verified directly with the gateway.', 'hosted-card-payments' );
		$this->has_fields         = false;
		$this->supports           = array( 'products' );

		$this->init_form_fields();
		$this->init_settings();

		$this->title       = $this->get_option( 'title' );
		$this->description = $this->get_option( 'description' );
		$this->enabled     = $this->get_option( 'enabled' );

		add_action( 'woocommerce_update_options_payment_gateways_' . $this->id, array( $this, 'process_admin_options' ) );
	}

	// -----------------------------------------------------------------------------------------
	// Settings
	// -----------------------------------------------------------------------------------------

	public function init_form_fields() {
		$this->form_fields = array(
			'enabled'      => array(
				'title'   => __( 'Enable/Disable', 'hosted-card-payments' ),
				'type'    => 'checkbox',
				'label'   => __( 'Enable Hosted Card Payments', 'hosted-card-payments' ),
				'default' => 'no',
			),
			'connection'   => array(
				'title' => __( 'Connection', 'hosted-card-payments' ),
				'type'  => 'connection_status',
			),
			'title'        => array(
				'title'       => __( 'Title', 'hosted-card-payments' ),
				'type'        => 'text',
				'description' => __( 'What the customer sees as the payment option at checkout.', 'hosted-card-payments' ),
				'default'     => __( 'Credit / Debit Card', 'hosted-card-payments' ),
				'desc_tip'    => true,
			),
			'description'  => array(
				'title'       => __( 'Description', 'hosted-card-payments' ),
				'type'        => 'textarea',
				'description' => __( 'Shown under the title at checkout.', 'hosted-card-payments' ),
				'default'     => __( 'Pay securely by card. You will be taken to a secure payment page to complete your order.', 'hosted-card-payments' ),
				'desc_tip'    => true,
			),
			'api_base_url' => array(
				'title'       => __( 'Gateway URL', 'hosted-card-payments' ),
				'type'        => 'text',
				'description' => __( 'The address of your payment gateway, with no trailing slash.', 'hosted-card-payments' ),
				'placeholder' => 'https://payments.example.com',
				'default'     => '',
			),
			'api_secret'   => array(
				'title'       => __( 'Shared secret', 'hosted-card-payments' ),
				'type'        => 'password',
				'description' => __( 'The same value as GATEWAY_API_SECRET on the gateway (at least 32 characters). It authenticates calls in both directions.', 'hosted-card-payments' ),
				'default'     => '',
			),
			'webhook_info' => array(
				'title'       => __( 'Webhook address', 'hosted-card-payments' ),
				'type'        => 'title',
				/* translators: %s: webhook URL */
				'description' => sprintf( __( 'Set STORE_WEBHOOK_URL on the gateway to: %s', 'hosted-card-payments' ), '<code>' . esc_html( rest_url( HCP_REST_NS . '/webhook' ) ) . '</code>' ),
			),
			'send_receipt' => array(
				'title'       => __( 'Stripe receipts', 'hosted-card-payments' ),
				'type'        => 'checkbox',
				'label'       => __( 'Also ask Stripe to email its own payment receipt to the customer', 'hosted-card-payments' ),
				'description' => __( 'Off by default: WooCommerce already sends the order emails.', 'hosted-card-payments' ),
				'default'     => 'no',
			),
			'debug'        => array(
				'title'       => __( 'Debug log', 'hosted-card-payments' ),
				'type'        => 'checkbox',
				'label'       => __( 'Log requests to WooCommerce > Status > Logs', 'hosted-card-payments' ),
				'description' => __( 'Errors are always logged. This adds routine messages. The secret is never logged.', 'hosted-card-payments' ),
				'default'     => 'no',
			),
		);
	}

	/**
	 * Gateway URL: https required unless it is a local address (for development).
	 *
	 * @param string $key   Field key.
	 * @param string $value Submitted value.
	 * @return string
	 */
	public function validate_api_base_url_field( $key, $value ) {
		$value = untrailingslashit( trim( (string) $value ) );
		if ( '' === $value ) {
			return '';
		}

		$host     = (string) wp_parse_url( $value, PHP_URL_HOST );
		$is_local = in_array( $host, array( 'localhost', '127.0.0.1', '::1', '[::1]' ), true ) || '.local' === substr( $host, -6 ) || '.test' === substr( $host, -5 );

		if ( ! preg_match( '#^https?://[^\s/]+#i', $value ) ) {
			WC_Admin_Settings::add_error( __( 'The gateway URL must start with https://', 'hosted-card-payments' ) );
			return (string) $this->get_option( 'api_base_url' );
		}
		if ( 0 === stripos( $value, 'http://' ) && ! $is_local ) {
			WC_Admin_Settings::add_error( __( 'The gateway URL must use https:// (plain http is only allowed for a local test address).', 'hosted-card-payments' ) );
			return (string) $this->get_option( 'api_base_url' );
		}
		return $value;
	}

	/**
	 * Shared secret: long enough to be a real secret.
	 *
	 * @param string $key   Field key.
	 * @param string $value Submitted value.
	 * @return string
	 */
	public function validate_api_secret_field( $key, $value ) {
		$value = trim( (string) $value );
		if ( '' !== $value && strlen( $value ) < 32 ) {
			WC_Admin_Settings::add_error( __( 'The shared secret must be at least 32 characters.', 'hosted-card-payments' ) );
			return (string) $this->get_option( 'api_secret' );
		}
		return $value;
	}

	/**
	 * A read-only row at the top of the settings: is the gateway reachable, does the secret match,
	 * and is Stripe in test or live mode. Cached for a minute.
	 *
	 * @param string $key  Field key.
	 * @param array  $data Field definition.
	 * @return string
	 */
	public function generate_connection_status_html( $key, $data ) {
		$client = HCP_Client::from_settings();

		if ( ! $client->is_configured() ) {
			$html = '<span style="color:#646970">' . esc_html__( 'Enter the gateway URL and the shared secret below, then save.', 'hosted-card-payments' ) . '</span>';
		} else {
			$settings  = get_option( 'woocommerce_' . $this->id . '_settings', array() );
			$cache_key = 'hcp_ping_' . md5( ( isset( $settings['api_base_url'] ) ? $settings['api_base_url'] : '' ) . ( isset( $settings['api_secret'] ) ? $settings['api_secret'] : '' ) );
			$ping      = get_transient( $cache_key );
			if ( false === $ping ) {
				$ping = $client->ping();
				set_transient( $cache_key, $ping, MINUTE_IN_SECONDS );
			}

			if ( $ping['ok'] && ! empty( $ping['data']['ok'] ) ) {
				$d     = $ping['data'];
				$live  = ! empty( $d['livemode'] );
				$html  = '<span style="color:#1a7f37;font-weight:600">&#10003; ' . esc_html__( 'Connected to the gateway.', 'hosted-card-payments' ) . '</span> ';
				$html .= $live
					? '<strong style="color:#b32d2e">' . esc_html__( 'Stripe is in LIVE mode: real cards will be charged.', 'hosted-card-payments' ) . '</strong>'
					: '<strong>' . esc_html__( 'Stripe is in TEST mode: no real money moves.', 'hosted-card-payments' ) . '</strong>';

				$warnings = array();
				if ( empty( $d['stripeConfigured'] ) ) {
					$warnings[] = __( 'The gateway has no Stripe secret key set.', 'hosted-card-payments' );
				}
				if ( empty( $d['webhookConfigured'] ) ) {
					$warnings[] = __( 'The gateway has no Stripe webhook signing secret set.', 'hosted-card-payments' );
				}
				if ( empty( $d['merchantWebhookConfigured'] ) ) {
					$warnings[] = __( 'The gateway has no STORE_WEBHOOK_URL set, so it cannot ping this shop.', 'hosted-card-payments' );
				}
				foreach ( $warnings as $warning ) {
					$html .= '<br><span style="color:#b32d2e">&#9888; ' . esc_html( $warning ) . '</span>';
				}
			} elseif ( 401 === $ping['code'] ) {
				$html = '<span style="color:#b32d2e;font-weight:600">&#10007; ' . esc_html__( 'The gateway rejected the shared secret. It must match GATEWAY_API_SECRET exactly.', 'hosted-card-payments' ) . '</span>';
			} else {
				$html = '<span style="color:#b32d2e;font-weight:600">&#10007; ' . esc_html__( 'Could not reach the gateway:', 'hosted-card-payments' ) . '</span> ' . esc_html( $ping['error'] );
			}
		}

		ob_start();
		?>
		<tr valign="top">
			<th scope="row" class="titledesc"><label><?php echo esc_html( $data['title'] ); ?></label></th>
			<td class="forminp"><?php echo wp_kses_post( $html ); ?></td>
		</tr>
		<?php
		return ob_get_clean();
	}

	// -----------------------------------------------------------------------------------------
	// Checkout
	// -----------------------------------------------------------------------------------------

	/**
	 * Only offered when configured.
	 *
	 * @return bool
	 */
	public function is_available() {
		return parent::is_available() && HCP_Client::from_settings()->is_configured();
	}

	public function payment_fields() {
		if ( $this->description ) {
			echo wp_kses_post( wpautop( wptexturize( $this->description ) ) );
		}
	}

	/**
	 * @param int $order_id Order id.
	 * @return array
	 */
	public function process_payment( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order ) {
			wc_add_notice( __( 'We could not find your order. Please try again.', 'hosted-card-payments' ), 'error' );
			return array( 'result' => 'failure' );
		}

		$client = HCP_Client::from_settings();
		if ( ! $client->is_configured() ) {
			HCP_Log::error( 'process_payment: the gateway URL or secret is not configured.' );
			wc_add_notice( __( 'This payment method is not available right now. Please choose another or contact us.', 'hosted-card-payments' ), 'error' );
			return array( 'result' => 'failure' );
		}

		$return_url = $this->get_return_url( $order );

		// Already paid (a double click, a back button): the confirmation page verifies it.
		if ( $order->is_paid() ) {
			return array(
				'result'   => 'success',
				'redirect' => $return_url,
			);
		}

		// Friendly message for the common case; other currencies are checked by the gateway itself.
		if ( 2 === HCP_Money::decimals( $order->get_currency() ) && HCP_Money::to_minor( $order->get_total(), $order->get_currency() ) < self::MIN_MINOR ) {
			wc_add_notice( __( 'This order total is below the minimum for card payments.', 'hosted-card-payments' ), 'error' );
			return array( 'result' => 'failure' );
		}

		// ONE PAYMENT PER ORDER: reuse the order's PaymentIntent on a retry.
		$existing = HCP_Payments::find_existing_payment( $order );

		if ( 'unavailable' === $existing['kind'] ) {
			// Not being able to ask must never fall through to opening a second payment.
			wc_add_notice( __( 'We could not reach the secure payment service. Please try again in a moment.', 'hosted-card-payments' ), 'error' );
			return array( 'result' => 'failure' );
		}

		if ( 'already_paid' === $existing['kind'] ) {
			return array(
				'result'   => 'success',
				'redirect' => $return_url,
			);
		}

		if ( 'reuse' === $existing['kind'] ) {
			$order->add_order_note( sprintf( 'Customer returned to pay; reusing %s.', $existing['pi'] ) );
			HCP_Queue::add( $order->get_id() );
			return array(
				'result'   => 'success',
				'redirect' => $client->pay_url( $existing['pi'] ),
			);
		}

		// kind === 'create'. Retire a stale one first, so it cannot be paid later and go unrecorded.
		if ( ! empty( $existing['stale'] ) ) {
			if ( ! empty( $existing['cancel_old'] ) ) {
				$cancelled = $client->cancel( $existing['stale'] );
				if ( ! $cancelled['ok'] && 404 !== $cancelled['code'] ) {
					if ( 409 === $cancelled['code'] ) {
						// It has moved on (most likely it was just paid). Let the confirmation page decide.
						return array(
							'result'   => 'success',
							'redirect' => $return_url,
						);
					}
					wc_add_notice( __( 'We could not reach the secure payment service. Please try again in a moment.', 'hosted-card-payments' ), 'error' );
					return array( 'result' => 'failure' );
				}
			}
			HCP_Payments::remember_previous( $order, $existing['stale'] );
			$order->add_order_note( sprintf( 'Replacing %s with a new payment (the earlier one was cancelled or no longer matches this order).', $existing['stale'] ) );
		}

		$payload = array(
			'orderId'     => (string) $order->get_id(),
			'orderNumber' => (string) $order->get_order_number(),
			'amount'      => (float) $order->get_total(),
			'currency'    => strtolower( (string) $order->get_currency() ),
			'returnUrl'   => $return_url,
		);
		if ( 'yes' === $this->get_option( 'send_receipt' ) && $order->get_billing_email() ) {
			$payload['customerEmail'] = $order->get_billing_email();
		}

		$created = $client->create( $payload );

		if ( ! $created['ok'] || empty( $created['data']['paymentIntentId'] ) ) {
			HCP_Log::error( sprintf( 'Could not open a payment for order %d: %s', $order->get_id(), $created['error'] ) );
			$order->add_order_note( 'Could not open a payment with the payment gateway: ' . $created['error'] );
			wc_add_notice( __( 'We could not start your payment. Please try again, or choose another payment method.', 'hosted-card-payments' ), 'error' );
			return array( 'result' => 'failure' );
		}

		$pi = (string) $created['data']['paymentIntentId'];
		$order->update_meta_data( HCP_Payments::META_PI, $pi );
		$order->add_order_note( sprintf( 'Sent the customer to the secure payment page (%s). Waiting for verified payment.', $pi ) );
		$order->save();
		HCP_Queue::add( $order->get_id() ); // The scheduled safety net keeps an eye on it until it is verified.

		return array(
			'result'   => 'success',
			'redirect' => $client->pay_url( $pi ),
		);
	}
}
