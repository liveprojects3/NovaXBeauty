<?php
/**
 * Runs when the plugin is deleted (not merely deactivated). Removes the plugin's own data:
 * its settings, its claims table, and its scheduled task. Orders and their notes are left alone.
 *
 * @package Hosted_Card_Payments
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

global $wpdb;

wp_clear_scheduled_hook( 'hcp_reconcile' );
delete_option( 'woocommerce_hosted_card_settings' );
delete_option( 'hcp_db_version' );

foreach ( array( 'hcp_claims', 'hcp_queue' ) as $hcp_name ) {
	$hcp_table = $wpdb->prefix . $hcp_name;
	$wpdb->query( "DROP TABLE IF EXISTS {$hcp_table}" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
}
