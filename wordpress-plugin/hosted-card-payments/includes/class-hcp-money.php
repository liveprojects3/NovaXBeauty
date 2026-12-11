<?php
/**
 * Minor-unit conversion that matches the gateway's own (lib/money.ts), so the amount the shop
 * expects and the amount Stripe reports are compared in the same units.
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Money {

	const ZERO_DECIMAL = array(
		'bif', 'clp', 'djf', 'gnf', 'jpy', 'kmf', 'krw', 'mga', 'pyg', 'rwf', 'ugx', 'vnd', 'vuv', 'xaf', 'xof', 'xpf',
	);

	const THREE_DECIMAL = array( 'bhd', 'jod', 'kwd', 'omr', 'tnd' );

	/**
	 * @param string $currency ISO currency code.
	 * @return int Number of decimal places Stripe uses for the currency.
	 */
	public static function decimals( $currency ) {
		$currency = strtolower( (string) $currency );
		if ( in_array( $currency, self::ZERO_DECIMAL, true ) ) {
			return 0;
		}
		if ( in_array( $currency, self::THREE_DECIMAL, true ) ) {
			return 3;
		}
		return 2;
	}

	/**
	 * 151.95 USD => 15195.
	 *
	 * @param float|string $amount   Amount in major units.
	 * @param string       $currency ISO currency code.
	 * @return int
	 */
	public static function to_minor( $amount, $currency ) {
		$decimals = self::decimals( $currency );
		return (int) round( (float) $amount * pow( 10, $decimals ) );
	}

	/**
	 * 15195 USD => "151.95 USD" (plain text, for order notes).
	 *
	 * @param int    $minor    Amount in minor units.
	 * @param string $currency ISO currency code.
	 * @return string
	 */
	public static function format( $minor, $currency ) {
		$decimals = self::decimals( $currency );
		return number_format( $minor / pow( 10, $decimals ), $decimals, '.', ',' ) . ' ' . strtoupper( (string) $currency );
	}
}
