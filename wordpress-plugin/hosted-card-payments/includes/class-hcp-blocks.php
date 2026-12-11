<?php
/**
 * Makes the payment method appear on the block-based checkout (the default since WooCommerce 8.3).
 * Without this, a gateway only shows on the old shortcode checkout.
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

use Automattic\WooCommerce\Blocks\Payments\Integrations\AbstractPaymentMethodType;

class HCP_Blocks_Support extends AbstractPaymentMethodType {

	/** @var string */
	protected $name = HCP_GATEWAY_ID;

	public function initialize() {
		$this->settings = get_option( 'woocommerce_' . HCP_GATEWAY_ID . '_settings', array() );
	}

	/**
	 * @return bool
	 */
	public function is_active() {
		return ! empty( $this->settings['enabled'] ) && 'yes' === $this->settings['enabled'] && HCP_Client::from_settings()->is_configured();
	}

	/**
	 * @return string[]
	 */
	public function get_payment_method_script_handles() {
		wp_register_script(
			'hcp-blocks',
			HCP_URL . 'assets/js/blocks.js',
			array( 'wc-blocks-registry', 'wc-settings', 'wp-element', 'wp-html-entities', 'wp-i18n' ),
			HCP_VERSION,
			true
		);
		return array( 'hcp-blocks' );
	}

	/**
	 * @return array
	 */
	public function get_payment_method_data() {
		return array(
			'title'       => isset( $this->settings['title'] ) ? $this->settings['title'] : __( 'Credit / Debit Card', 'hosted-card-payments' ),
			'description' => isset( $this->settings['description'] ) ? $this->settings['description'] : '',
			'supports'    => array( 'products' ),
		);
	}
}
