<?php
/**
 * The order-received (thank-you) page.
 *
 * It must NOT decide "paid" or "failed" from the order's stored status at page load: a customer is
 * usually redirected back BEFORE the webhook has landed, so that status is only a snapshot. Instead
 * a small script asks the shop (which asks the gateway, which reads Stripe) and shows a calm
 * "confirming" state while it waits. It never tells the customer "you have not been charged".
 *
 * Works on the classic checkout and on block-based order confirmation pages alike: the script
 * builds its own panel rather than depending on either template.
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Thankyou {

	public static function init() {
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'enqueue' ) );
		add_filter( 'woocommerce_thankyou_order_received_text', array( __CLASS__, 'received_text' ), 10, 2 );
	}

	/**
	 * The order on this page, but only when the visitor holds its key and it is ours.
	 *
	 * @return WC_Order|null
	 */
	private static function current_order() {
		if ( ! function_exists( 'is_order_received_page' ) || ! is_order_received_page() ) {
			return null;
		}

		$order_id = absint( get_query_var( 'order-received' ) );
		if ( ! $order_id ) {
			return null;
		}

		$order = wc_get_order( $order_id );
		$key   = isset( $_GET['key'] ) ? wc_clean( wp_unslash( $_GET['key'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( ! $order || '' === $key || ! hash_equals( (string) $order->get_order_key(), (string) $key ) ) {
			return null;
		}
		if ( HCP_GATEWAY_ID !== $order->get_payment_method() ) {
			return null;
		}
		return $order;
	}

	public static function enqueue() {
		$order = self::current_order();
		if ( ! $order ) {
			return;
		}

		wp_enqueue_style( 'hcp-thankyou', HCP_URL . 'assets/css/thankyou.css', array(), HCP_VERSION );
		wp_enqueue_script( 'hcp-thankyou', HCP_URL . 'assets/js/thankyou.js', array(), HCP_VERSION, true );

		$support = get_option( 'woocommerce_email_from_address' );
		if ( ! $support || ! is_email( $support ) ) {
			$support = get_option( 'admin_email' );
		}

		wp_localize_script(
			'hcp-thankyou',
			'HCP_THANKYOU',
			array(
				'endpoint'     => esc_url_raw( rest_url( HCP_REST_NS . '/confirm' ) ),
				'orderId'      => $order->get_id(),
				'orderNumber'  => $order->get_order_number(),
				'orderKey'     => $order->get_order_key(),
				// Only an order already finalized starts out as confirmed. Everything else starts as
				// "confirming" and is decided by asking, never by the stored status.
				'initial'      => HCP_Claims::is_done( $order->get_id() ) ? 'verified' : 'confirming',
				'retryUrl'     => $order->needs_payment() ? $order->get_checkout_payment_url() : wc_get_checkout_url(),
				'supportEmail' => $support,
				// WooCommerce's own sentence, restored on the page once the payment is verified.
				'receivedText' => __( 'Thank you. Your order has been received.', 'woocommerce' ), // phpcs:ignore WordPress.WP.I18n.TextDomainMismatch
			)
		);
	}

	/**
	 * Classic template only: until the payment is verified, don't say the order is "received and
	 * paid". (The script's panel carries the real status on every template.)
	 *
	 * @param string        $text  Default text.
	 * @param WC_Order|null $order Order.
	 * @return string
	 */
	public static function received_text( $text, $order ) {
		if ( $order instanceof WC_Order && HCP_GATEWAY_ID === $order->get_payment_method() && ! HCP_Claims::is_done( $order->get_id() ) ) {
			return esc_html__( 'Thank you. Your order has been saved and we are confirming your payment now.', 'hosted-card-payments' );
		}
		return $text;
	}
}
