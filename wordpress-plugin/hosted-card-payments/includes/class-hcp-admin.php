<?php
/**
 * Order screen extras: the payment reference, a flag when a person needs to look, and a "re-check"
 * action. The action never marks anything paid by hand: it asks the gateway, like everything else.
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Admin {

	const ACTION = 'hcp_recheck';

	public static function init() {
		add_action( 'woocommerce_admin_order_data_after_billing_address', array( __CLASS__, 'show_reference' ) );
		add_filter( 'woocommerce_order_actions', array( __CLASS__, 'add_action' ) );
		add_action( 'woocommerce_order_action_' . self::ACTION, array( __CLASS__, 'run_action' ) );
	}

	/**
	 * @param WC_Order $order Order.
	 */
	public static function show_reference( $order ) {
		if ( ! $order instanceof WC_Order || HCP_GATEWAY_ID !== $order->get_payment_method() ) {
			return;
		}

		$pi = (string) $order->get_meta( HCP_Payments::META_PI );
		if ( '' === $pi ) {
			return;
		}

		$mode = $order->get_meta( HCP_Payments::META_LIVEMODE );
		echo '<p class="form-field form-field-wide"><strong>' . esc_html__( 'Payment reference', 'hosted-card-payments' ) . '</strong><br>';
		echo '<code>' . esc_html( $pi ) . '</code>';
		if ( 'no' === $mode ) {
			echo ' <span style="color:#996800;font-weight:600">' . esc_html__( 'TEST MODE', 'hosted-card-payments' ) . '</span>';
		}
		echo '</p>';

		if ( 'yes' === $order->get_meta( HCP_Payments::META_REVIEW ) ) {
			echo '<p style="color:#b32d2e;font-weight:600">&#9888; ' . esc_html__( 'Needs review: see the order notes.', 'hosted-card-payments' ) . '</p>';
		}
	}

	/**
	 * @param array $actions Order actions.
	 * @return array
	 */
	public static function add_action( $actions ) {
		global $theorder;
		if ( $theorder instanceof WC_Order && HCP_GATEWAY_ID === $theorder->get_payment_method() && $theorder->get_meta( HCP_Payments::META_PI ) ) {
			$actions[ self::ACTION ] = __( 'Re-check payment with the gateway', 'hosted-card-payments' );
		}
		return $actions;
	}

	/**
	 * @param WC_Order $order Order.
	 */
	public static function run_action( $order ) {
		$sync   = HCP_Payments::sync_order( $order, 'admin re-check' );
		$refund = HCP_Payments::sync_refund( wc_get_order( $order->get_id() ) );

		$order = wc_get_order( $order->get_id() );
		$order->add_order_note(
			sprintf(
				'Re-check requested by an administrator. Payment: %1$s. Refund sync: %2$s.',
				$sync['state'] . ( '' !== $sync['message'] ? ' (' . $sync['message'] . ')' : '' ),
				! empty( $refund['error'] ) ? 'error (' . $refund['error'] . ')' : $refund['action']
			)
		);
	}
}
