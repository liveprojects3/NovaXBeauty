<?php
/**
 * TEST RIG ONLY. Switches the shop to HPOS (High-Performance Order Storage), like the live shop,
 * and creates a customer account for the logged-in-only checkout. Included by the rig's setup.
 */

use Automattic\WooCommerce\Internal\DataStores\Orders\CustomOrdersTableController;
use Automattic\WooCommerce\Internal\DataStores\Orders\DataSynchronizer;
use Automattic\WooCommerce\Utilities\OrderUtil;

$container = wc_get_container();
$sync      = $container->get( DataSynchronizer::class );
$sync->create_database_tables();
update_option( CustomOrdersTableController::CUSTOM_ORDERS_TABLE_USAGE_ENABLED_OPTION, 'yes' );
update_option( DataSynchronizer::ORDERS_DATA_SYNC_ENABLED_OPTION, 'no' );

if ( ! username_exists( 'shopper' ) ) {
	$uid = wp_create_user( 'shopper', 'shopper-pass-123', 'shopper@example.com' );
	( new WP_User( $uid ) )->set_role( 'customer' );
}

/** @return bool Whether orders are stored in the HPOS tables. */
function hcp_test_hpos_enabled() {
	return OrderUtil::custom_orders_table_usage_is_enabled();
}
