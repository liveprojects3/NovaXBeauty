<?php
/**
 * The guard that makes finalizing an order idempotent.
 *
 * A webhook ping, the customer's confirmation page polling, the reconciliation cron and an admin
 * "re-check" can all try to finalize the same order at the same moment. Exactly one of them may
 * run the side effects (mark paid, reduce stock, send emails).
 *
 * That is done with an INSERT into a table whose primary key is the order id: the database lets
 * exactly one writer create the row, whatever the order storage mode (legacy posts or HPOS). The
 * rest see "busy" or "done". A claim that was never completed (the process died halfway) goes stale
 * after STALE_AFTER seconds and can be taken over by compare-and-swap.
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Claims {

	const DB_VERSION  = '2';
	const STALE_AFTER = 120;

	/**
	 * @return string
	 */
	public static function table() {
		global $wpdb;
		return $wpdb->prefix . 'hcp_claims';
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
			claimed_at datetime NOT NULL,
			completed_at datetime DEFAULT NULL,
			PRIMARY KEY  (order_id)
		) {$charset};"
		);

		// The work queue for the scheduled safety net lives alongside the claims.
		HCP_Queue::install();

		update_option( 'hcp_db_version', self::DB_VERSION );
	}

	/**
	 * Installs the tables when they are missing (for example after a file-copy install that skipped
	 * the activation hook).
	 */
	public static function maybe_install() {
		if ( get_option( 'hcp_db_version' ) !== self::DB_VERSION ) {
			self::install();
		}
	}

	/**
	 * Removes the table (plugin uninstall only).
	 */
	public static function uninstall() {
		global $wpdb;
		$table = self::table();
		$wpdb->query( "DROP TABLE IF EXISTS {$table}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		HCP_Queue::uninstall();
		delete_option( 'hcp_db_version' );
	}

	/**
	 * Tries to claim an order for finalization.
	 *
	 * @param int $order_id Order id.
	 * @return string 'won' (caller may proceed), 'done' (already finalized), 'busy' (someone else is
	 *                finalizing right now) or 'error' (the guard itself failed; do not proceed).
	 */
	public static function acquire( $order_id ) {
		global $wpdb;
		$table    = self::table();
		$order_id = absint( $order_id );
		$now      = gmdate( 'Y-m-d H:i:s' );

		$insert = function () use ( $wpdb, $table, $order_id, $now ) {
			$previous = $wpdb->suppress_errors( true );
			$result   = $wpdb->query(
				$wpdb->prepare(
					"INSERT IGNORE INTO {$table} (order_id, claimed_at) VALUES (%d, %s)", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
					$order_id,
					$now
				)
			);
			$wpdb->suppress_errors( $previous );
			return $result;
		};

		$inserted = $insert();
		if ( false === $inserted ) {
			// Most likely the table does not exist yet. Create it and try once more.
			self::install();
			$inserted = $insert();
			if ( false === $inserted ) {
				HCP_Log::error( 'Could not write to the claims table: ' . $wpdb->last_error );
				return 'error';
			}
		}

		if ( 1 === (int) $inserted ) {
			return 'won';
		}

		$row = $wpdb->get_row(
			$wpdb->prepare(
				"SELECT claimed_at, completed_at FROM {$table} WHERE order_id = %d", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$order_id
			)
		);

		if ( ! $row ) {
			return 'busy'; // The row vanished between the two statements; the caller retries.
		}

		if ( ! empty( $row->completed_at ) ) {
			return 'done';
		}

		if ( time() - (int) strtotime( $row->claimed_at . ' UTC' ) > self::STALE_AFTER ) {
			$taken = $wpdb->query(
				$wpdb->prepare(
					"UPDATE {$table} SET claimed_at = %s WHERE order_id = %d AND completed_at IS NULL AND claimed_at = %s", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
					$now,
					$order_id,
					$row->claimed_at
				)
			);
			if ( 1 === (int) $taken ) {
				return 'won';
			}
		}

		return 'busy';
	}

	/**
	 * Marks a claim as finished: the order is finalized for good.
	 *
	 * @param int $order_id Order id.
	 */
	public static function complete( $order_id ) {
		global $wpdb;
		$table = self::table();
		$wpdb->query(
			$wpdb->prepare(
				"UPDATE {$table} SET completed_at = %s WHERE order_id = %d", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				gmdate( 'Y-m-d H:i:s' ),
				absint( $order_id )
			)
		);
	}

	/**
	 * Gives up a claim that did not finish, so the next caller can try again.
	 *
	 * @param int $order_id Order id.
	 */
	public static function release( $order_id ) {
		global $wpdb;
		$table = self::table();
		$wpdb->query(
			$wpdb->prepare(
				"DELETE FROM {$table} WHERE order_id = %d AND completed_at IS NULL", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				absint( $order_id )
			)
		);
	}

	/**
	 * @param int $order_id Order id.
	 * @return bool Whether the order has been finalized.
	 */
	public static function is_done( $order_id ) {
		global $wpdb;
		$table = self::table();
		$value = $wpdb->get_var(
			$wpdb->prepare(
				"SELECT completed_at FROM {$table} WHERE order_id = %d", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				absint( $order_id )
			)
		);
		return ! empty( $value );
	}
}
