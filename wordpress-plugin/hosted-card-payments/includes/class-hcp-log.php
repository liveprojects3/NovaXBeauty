<?php
/**
 * Logging to WooCommerce > Status > Logs (source: hosted-card-payments).
 *
 * Errors are always written. Debug lines are written only when the "Debug log" setting is on, and
 * they never contain the shared secret.
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Log {

	const SOURCE = 'hosted-card-payments';

	/**
	 * @param string $message Message to write.
	 */
	public static function error( $message ) {
		self::write( 'error', $message );
	}

	/**
	 * @param string $message Message to write.
	 */
	public static function debug( $message ) {
		$settings = get_option( 'woocommerce_' . HCP_GATEWAY_ID . '_settings', array() );
		if ( is_array( $settings ) && isset( $settings['debug'] ) && 'yes' === $settings['debug'] ) {
			self::write( 'debug', $message );
		}
	}

	/**
	 * @param string $level   PSR-3 level.
	 * @param string $message Message to write.
	 */
	private static function write( $level, $message ) {
		if ( ! function_exists( 'wc_get_logger' ) ) {
			return;
		}
		wc_get_logger()->log( $level, $message, array( 'source' => self::SOURCE ) );
	}
}
