<?php
/**
 * The list of orders whose payment is still waiting to be verified, for the scheduled safety net.
 *
 * An order is added when its payment is opened and removed once it is finalized (or no longer
 * needs watching). The scheduled check reads this table directly rather than asking WooCommerce
 * for "unpaid orders with a payment": WooCommerce's order queries do not apply custom meta filters
 * the same way on every storage mode, and a plain table keeps the check fast and predictable.
 *
 * Each order is looked at less and less often while it stays unpaid, newest first, so a pile of
 * abandoned checkouts can never keep a genuinely paid order from being reached.
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Queue {

	/** First look this long after the payment was opened (the customer may still be paying). */
	const FIRST_CHECK_AFTER = 300;

	/** Stop watching after this long. */
	const KEEP_FOR = 3 * DAY_IN_SECONDS;

	/** Seconds to wait before looking again, after the 1st, 2nd, 3rd... check. */
	const BACKOFF = array( 900, 1800, 3600, 10800, 21600, 43200, 86400 );

	/**
	 * @return string
	 */
	public static function table() {
		global $wpdb;
		return $wpdb->prefix . 'hcp_queue';
	}

	/**
	 * Creates the table (safe to run repeatedly).
	 */
	public static function install() {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';

		$table   = self::table();
		$charset = $wpdb->get_charset_collate();

		dbDelta(
			"CREATE TABLE {$table} (
			order_id bigint(20) unsigned NOT NULL,
			queued_at bigint(20) unsigned NOT NULL,
			next_check bigint(20) unsigned NOT NULL,
			checks int(10) unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY  (order_id),
			KEY next_check (next_check)
		) {$charset};"
		);
	}

	/**
	 * Removes the table (plugin uninstall only).
	 */
	public static function uninstall() {
		global $wpdb;
		$table = self::table();
		$wpdb->query( "DROP TABLE IF EXISTS {$table}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	}

	/**
	 * Starts watching an order. Does nothing if it is already being watched.
	 *
	 * @param int $order_id Order id.
	 */
	public static function add( $order_id ) {
		global $wpdb;
		$table = self::table();
		$now   = time();

		$previous = $wpdb->suppress_errors( true );
		$result   = $wpdb->query(
			$wpdb->prepare(
				"INSERT IGNORE INTO {$table} (order_id, queued_at, next_check, checks) VALUES (%d, %d, %d, 0)", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				absint( $order_id ),
				$now,
				$now + self::FIRST_CHECK_AFTER
			)
		);
		if ( false === $result ) {
			HCP_Claims::install(); // Creates both tables: the queue table was probably missing.
			$wpdb->query(
				$wpdb->prepare(
					"INSERT IGNORE INTO {$table} (order_id, queued_at, next_check, checks) VALUES (%d, %d, %d, 0)", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
					absint( $order_id ),
					$now,
					$now + self::FIRST_CHECK_AFTER
				)
			);
		}
		$wpdb->suppress_errors( $previous );
	}

	/**
	 * Stops watching an order.
	 *
	 * @param int $order_id Order id.
	 */
	public static function remove( $order_id ) {
		global $wpdb;
		$table = self::table();
		$wpdb->query(
			$wpdb->prepare(
				"DELETE FROM {$table} WHERE order_id = %d", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				absint( $order_id )
			)
		);
	}

	/**
	 * The orders due a look right now, newest first.
	 *
	 * @param int $limit Maximum number to return.
	 * @param int $now   Current time (a parameter so it can be tested).
	 * @return int[]
	 */
	public static function due( $limit = 25, $now = 0 ) {
		global $wpdb;
		$table = self::table();
		$now   = $now ? (int) $now : time();

		$ids = $wpdb->get_col(
			$wpdb->prepare(
				"SELECT order_id FROM {$table} WHERE next_check <= %d AND queued_at >= %d ORDER BY queued_at DESC LIMIT %d", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$now,
				$now - self::KEEP_FOR,
				$limit
			)
		);
		return array_map( 'intval', (array) $ids );
	}

	/**
	 * An order was checked and is still unpaid: look again later, and less often each time.
	 *
	 * @param int $order_id Order id.
	 * @param int $now      Current time.
	 */
	public static function defer( $order_id, $now = 0 ) {
		global $wpdb;
		$table = self::table();
		$now   = $now ? (int) $now : time();

		$checks = (int) $wpdb->get_var(
			$wpdb->prepare(
				"SELECT checks FROM {$table} WHERE order_id = %d", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				absint( $order_id )
			)
		) + 1;

		$steps = self::BACKOFF;
		$wait  = $steps[ min( $checks, count( $steps ) ) - 1 ];

		$wpdb->query(
			$wpdb->prepare(
				"UPDATE {$table} SET checks = %d, next_check = %d WHERE order_id = %d", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$checks,
				$now + $wait,
				absint( $order_id )
			)
		);
	}

	/**
	 * Drops orders that have been watched for longer than we are willing to.
	 *
	 * @param int $now Current time.
	 */
	public static function purge( $now = 0 ) {
		global $wpdb;
		$table = self::table();
		$now   = $now ? (int) $now : time();
		$wpdb->query(
			$wpdb->prepare(
				"DELETE FROM {$table} WHERE queued_at < %d", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$now - self::KEEP_FOR
			)
		);
	}
}
