<?php
/**
 * The shop side of the payment contract: the WooCommerce equivalent of a merchant's
 * `finalizeOrder`, status sync and refund sync.
 *
 * The rules it enforces:
 *
 *  1. TRUST. A webhook body or a redirect is never the verdict. Every decision is made from the
 *     gateway's own status endpoint, which reads straight from Stripe. The order id and the amount
 *     are checked against the PaymentIntent's metadata, never against anything a client sent.
 *  2. ONE PAYMENT PER ORDER. A retried checkout reuses the order's PaymentIntent. When a
 *     replacement is unavoidable the old, still-payable one is cancelled first.
 *  3. IDEMPOTENT FINALIZATION. An atomic claim (HCP_Claims) means a webhook ping, a customer's
 *     confirmation page, the reconciliation cron and an admin re-check can never double-process an
 *     order or send duplicate emails.
 *  4. REINSTATE CANCELLED ORDERS. A payment that lands on an order that was cancelled (the unpaid
 *     order timer, or an earlier failure) brings the order back to paid, flagging anything that
 *     could not be re-reserved.
 *  5. REFUND SYNC. A full refund marks the order refunded; a partial refund only leaves a note.
 *
 * @package Hosted_Card_Payments
 */

defined( 'ABSPATH' ) || exit;

class HCP_Payments {

	const META_PI        = '_hcp_payment_intent_id';
	const META_PREVIOUS  = '_hcp_previous_payment_intents';
	const META_LIVEMODE  = '_hcp_livemode';
	const META_FINALIZED = '_hcp_finalized';
	const META_REVIEW    = '_hcp_needs_review';
	const META_PARTIAL   = '_hcp_partial_refund_minor';
	const META_MISMATCH  = '_hcp_mismatch_noted';

	// What a caller (the confirmation page, the webhook) is told.
	const STATE_VERIFIED      = 'verified';
	const STATE_CONFIRMING    = 'confirming';
	const STATE_PROCESSING    = 'processing';
	const STATE_NOT_COMPLETED = 'not_completed';
	const STATE_REVIEW        = 'needs_review';

	/** PaymentIntent states where the customer can still (re)try paying on the hosted page. */
	const PAYABLE = array( 'requires_payment_method', 'requires_confirmation', 'requires_action' );

	/** States where money has been, or is about to be, taken. */
	const PAID_OR_PAYING = array( 'succeeded', 'processing', 'requires_capture' );

	// -----------------------------------------------------------------------------------------
	// Results
	// -----------------------------------------------------------------------------------------

	/**
	 * @param string $state   One of the STATE_ constants.
	 * @param string $message Internal message (never shown to a customer verbatim).
	 * @param bool   $retry   Whether a webhook caller should ask for the ping to be redelivered.
	 * @return array
	 */
	private static function result( $state, $message = '', $retry = false ) {
		return array(
			'state'   => $state,
			'message' => $message,
			'retry'   => $retry,
		);
	}

	// -----------------------------------------------------------------------------------------
	// Affiliates
	// -----------------------------------------------------------------------------------------
	//
	// Affiliate plugins do not need anything special from a payment gateway, as long as the gateway
	// moves orders through WooCommerce's own lifecycle. Affiliatly, for example, registers a referral
	// when the order is created, then follows `woocommerce_order_status_changed` (completed = paid,
	// cancelled, refunded) and `woocommerce_order_refunded` (partial refunds adjust the commission).
	// So this plugin only ever uses real status transitions (payment_complete, update_status) and
	// real refund records (wc_create_refund), exactly once per order thanks to the claim, and never
	// writes order data behind WooCommerce's back.
	//
	// The one place a person has to step in is a partial refund made in Stripe: it is only noted
	// here (by design), so the commission is adjusted when the refund is recorded in WooCommerce.

	/**
	 * Whether an affiliate or referral plugin is active. Filterable for ones not listed.
	 *
	 * @return bool
	 */
	public static function affiliate_tracking_active() {
		$active = function_exists( 'affiliatly_loader_order_changed' ) // Affiliatly.
			|| function_exists( 'affiliate_wp' ) // AffiliateWP.
			|| class_exists( 'YITH_WCAF' ) // YITH WooCommerce Affiliates.
			|| defined( 'SLICEWP_VERSION' ); // SliceWP.

		return (bool) apply_filters( 'hcp_affiliate_tracking_active', $active );
	}

	// -----------------------------------------------------------------------------------------
	// One payment per order
	// -----------------------------------------------------------------------------------------

	/**
	 * Decides what to do about the PaymentIntent an order may already have.
	 *
	 * @param WC_Order $order Order.
	 * @return array {
	 *     @type string $kind        'create' (open a new one), 'reuse', 'already_paid' or 'unavailable'
	 *                               (the gateway could not be asked; do NOT open a second payment).
	 *     @type string $pi          The existing PaymentIntent id, for 'reuse' / 'already_paid'.
	 *     @type string $stale       An old PaymentIntent to retire before creating a new one.
	 *     @type bool   $cancel_old  Whether that old one is still payable and must be cancelled.
	 *     @type string $error       Reason, for 'unavailable'.
	 * }
	 */
	public static function find_existing_payment( $order ) {
		$pi = (string) $order->get_meta( self::META_PI );
		if ( '' === $pi ) {
			return array( 'kind' => 'create' );
		}

		$res = HCP_Client::from_settings()->status( $pi );
		if ( ! $res['ok'] ) {
			if ( 404 === $res['code'] ) {
				// The gateway has never heard of it (a different Stripe account or mode). It is dead.
				return array(
					'kind'       => 'create',
					'stale'      => $pi,
					'cancel_old' => false,
				);
			}
			return array(
				'kind'  => 'unavailable',
				'error' => $res['error'],
			);
		}

		$data     = $res['data'];
		$status   = isset( $data['status'] ) ? (string) $data['status'] : '';
		$currency = strtolower( (string) $order->get_currency() );
		$expected = HCP_Money::to_minor( $order->get_total(), $currency );

		if ( in_array( $status, self::PAID_OR_PAYING, true ) ) {
			// Paid (or paying) already: the confirmation page verifies it and finalizes.
			return array(
				'kind' => 'already_paid',
				'pi'   => $pi,
			);
		}

		$matches = isset( $data['metadata']['orderId'] )
			&& (string) $data['metadata']['orderId'] === (string) $order->get_id()
			&& isset( $data['amount'] ) && (int) $data['amount'] === $expected
			&& isset( $data['currency'] ) && strtolower( (string) $data['currency'] ) === $currency;

		if ( $matches && in_array( $status, self::PAYABLE, true ) ) {
			return array(
				'kind' => 'reuse',
				'pi'   => $pi,
			);
		}

		// Canceled, or payable but for a different total: a new one is needed. A payable one must be
		// cancelled first, or it could still be paid later and never be recorded.
		return array(
			'kind'       => 'create',
			'stale'      => $pi,
			'cancel_old' => in_array( $status, self::PAYABLE, true ),
		);
	}

	/**
	 * Remembers a retired PaymentIntent on the order, for reconciliation.
	 *
	 * @param WC_Order $order Order.
	 * @param string   $pi    PaymentIntent id.
	 */
	public static function remember_previous( $order, $pi ) {
		$list = $order->get_meta( self::META_PREVIOUS );
		$list = is_array( $list ) ? $list : array();
		if ( ! in_array( $pi, $list, true ) ) {
			$list[] = $pi;
			$order->update_meta_data( self::META_PREVIOUS, $list );
		}
	}

	// -----------------------------------------------------------------------------------------
	// Verify, then finalize
	// -----------------------------------------------------------------------------------------

	/**
	 * Asks the gateway what really happened to this order's payment and acts on the answer.
	 * Safe to call from anywhere, any number of times, concurrently.
	 *
	 * @param WC_Order $order  Order.
	 * @param string   $source Where the call came from (webhook, thankyou, cron, admin), for notes.
	 * @return array
	 */
	public static function sync_order( $order, $source = '' ) {
		$order_id = $order->get_id();

		if ( HCP_Claims::is_done( $order_id ) ) {
			return self::result( self::STATE_VERIFIED );
		}

		$pi = (string) $order->get_meta( self::META_PI );
		if ( '' === $pi ) {
			return self::result( self::STATE_REVIEW, 'No payment reference on this order.' );
		}

		$res = HCP_Client::from_settings()->status( $pi );
		if ( ! $res['ok'] ) {
			// Could not reach the gateway (or it errored). That says nothing about whether the
			// customer paid, so this is never reported as "not paid".
			return self::result( self::STATE_REVIEW, 'Could not verify with the gateway: ' . $res['error'], true );
		}

		$data = $res['data'];

		// The order to finalize is only ever the one the gateway's own PaymentIntent names.
		$named = isset( $data['metadata']['orderId'] ) ? (string) $data['metadata']['orderId'] : '';
		if ( $named !== (string) $order_id ) {
			HCP_Log::error( sprintf( 'Order/payment mismatch: order %d holds %s, which belongs to order "%s".', $order_id, $pi, $named ) );
			return self::result( self::STATE_REVIEW, 'This payment belongs to a different order.' );
		}

		$status = isset( $data['status'] ) ? (string) $data['status'] : '';
		if ( 'succeeded' !== $status ) {
			return self::map_unpaid( $status );
		}

		// Amount and currency are checked against the gateway's record of the payment.
		$currency = strtolower( (string) $order->get_currency() );
		$expected = HCP_Money::to_minor( $order->get_total(), $currency );
		$paid     = isset( $data['amount'] ) ? (int) $data['amount'] : -1;
		$paid_cur = isset( $data['currency'] ) ? strtolower( (string) $data['currency'] ) : '';

		if ( $paid !== $expected || $paid_cur !== $currency ) {
			self::flag_mismatch( $order, $paid, $paid_cur, $expected, $currency );
			return self::result( self::STATE_REVIEW, 'The amount paid does not match the order total.' );
		}

		return self::finalize( $order, $data, $pi, $source );
	}

	/**
	 * @param string $status PaymentIntent status other than 'succeeded'.
	 * @return array
	 */
	private static function map_unpaid( $status ) {
		if ( in_array( $status, array( 'requires_payment_method', 'requires_confirmation', 'requires_action', 'canceled' ), true ) ) {
			return self::result( self::STATE_NOT_COMPLETED, 'Gateway reports: ' . $status );
		}
		// processing, requires_capture, or anything unrecognised: money may be on its way.
		return self::result( self::STATE_PROCESSING, 'Gateway reports: ' . $status );
	}

	/**
	 * Money arrived for the wrong amount. Hold the order for a person, once.
	 *
	 * @param WC_Order $order    Order.
	 * @param int      $paid     Paid, minor units.
	 * @param string   $paid_cur Paid currency.
	 * @param int      $expected Expected, minor units.
	 * @param string   $currency Expected currency.
	 */
	private static function flag_mismatch( $order, $paid, $paid_cur, $expected, $currency ) {
		$fingerprint = $paid . $paid_cur . '/' . $expected . $currency;
		if ( $order->get_meta( self::META_MISMATCH ) === $fingerprint ) {
			return;
		}
		HCP_Log::error( sprintf( 'Amount mismatch on order %d: paid %s, expected %s.', $order->get_id(), HCP_Money::format( $paid, $paid_cur ), HCP_Money::format( $expected, $currency ) ) );
		$order->update_meta_data( self::META_MISMATCH, $fingerprint );
		$order->update_meta_data( self::META_REVIEW, 'yes' );
		$note = sprintf(
			/* translators: 1: amount paid, 2: amount expected */
			'NEEDS REVIEW: The payment gateway reports %1$s paid, but this order is for %2$s. The order was not marked paid automatically.',
			HCP_Money::format( $paid, $paid_cur ),
			HCP_Money::format( $expected, $currency )
		);
		if ( ! $order->is_paid() && ! $order->has_status( 'on-hold' ) ) {
			$order->update_status( 'on-hold', $note );
		} else {
			$order->add_order_note( $note );
			$order->save();
		}
	}

	/**
	 * Marks a verified payment on the order. Exactly one caller at a time gets past the claim.
	 *
	 * @param WC_Order $order  Order.
	 * @param array    $data   The gateway's status data.
	 * @param string   $pi     PaymentIntent id.
	 * @param string   $source Where the call came from.
	 * @return array
	 */
	private static function finalize( $order, $data, $pi, $source ) {
		$order_id = $order->get_id();

		// A refunded order must never be resurrected by a late payment confirmation.
		if ( $order->has_status( 'refunded' ) ) {
			return self::result( self::STATE_VERIFIED, 'Order is refunded; left as is.' );
		}

		$claim = HCP_Claims::acquire( $order_id );
		if ( 'done' === $claim ) {
			return self::result( self::STATE_VERIFIED );
		}
		if ( 'busy' === $claim ) {
			return self::result( self::STATE_CONFIRMING, 'Another process is finalizing this order.', true );
		}
		if ( 'won' !== $claim ) {
			return self::result( self::STATE_REVIEW, 'Could not take the finalization lock.', true );
		}

		try {
			// Re-read inside the claim so the decision is made on the order's current state.
			$fresh = wc_get_order( $order_id );
			if ( $fresh ) {
				$order = $fresh;
			}

			if ( $order->has_status( 'refunded' ) ) {
				HCP_Claims::complete( $order_id );
				HCP_Queue::remove( $order_id );
				return self::result( self::STATE_VERIFIED, 'Order is refunded; left as is.' );
			}

			$problems      = array();
			$was_cancelled = $order->has_status( 'cancelled' );
			$livemode      = ! empty( $data['livemode'] );
			$amount        = HCP_Money::format( (int) $data['amount'], (string) $data['currency'] );
			$mode_label    = $livemode ? '' : ' [TEST MODE]';

			$order->update_meta_data( self::META_LIVEMODE, $livemode ? 'yes' : 'no' );

			if ( ! $order->is_paid() || $was_cancelled ) {
				if ( $was_cancelled ) {
					HCP_Log::error( sprintf( 'Order %d was cancelled but its payment succeeded: reinstating.', $order_id ) );
					$order->add_order_note( 'Payment was received after this order had been cancelled (for example a retry after a declined attempt, or the unpaid-order timer). Reinstating it as paid.' );
				}

				$order->save(); // Persist the meta before payment_complete reloads state.
				$completed = $order->payment_complete( $pi );

				// payment_complete reloads state; fetch the order again for everything below.
				$order = wc_get_order( $order_id );

				if ( ! $completed ) {
					$problems[] = sprintf( 'the order was in status "%s" and could not be marked paid automatically', $order->get_status() );
					if ( ! $order->has_status( 'on-hold' ) ) {
						$order->update_status( 'on-hold' );
					}
				}

				if ( $was_cancelled ) {
					$problems = array_merge( $problems, self::check_reinstatement( $order ) );
					if ( self::affiliate_tracking_active() ) {
						$order->add_order_note( 'Affiliate tracking is active on this shop. Referral status follows the order status, so it should be back to unpaid/pending now; worth a quick look at the referral.' );
					}
					/**
					 * A cancelled order was brought back to paid because its payment succeeded.
					 *
					 * @param WC_Order $order    The order.
					 * @param string[] $problems Anything that could not be re-reserved.
					 */
					do_action( 'hcp_order_reinstated', $order, $problems );
				}

				$order->add_order_note(
					sprintf(
						/* translators: 1: PaymentIntent id, 2: amount, 3: " [TEST MODE]" or empty, 4: source */
						'Payment confirmed by the payment gateway (%1$s, %2$s)%3$s. Verified with Stripe%4$s.',
						$pi,
						$amount,
						$mode_label,
						'' !== $source ? ' via ' . $source : ''
					)
				);
			} else {
				$order->add_order_note( sprintf( 'Payment confirmation received for %s; the order was already marked paid.', $pi ) );
			}

			if ( ! empty( $problems ) ) {
				$text = 'NEEDS REVIEW: ' . implode( '; ', $problems ) . '.';
				$order->add_order_note( $text );
				$order->update_meta_data( self::META_REVIEW, 'yes' );
				self::notify_admin( $order, $text );
			}

			$order->update_meta_data( self::META_FINALIZED, 'yes' );
			$order->save();

			HCP_Claims::complete( $order_id );
			HCP_Queue::remove( $order_id );

			/**
			 * A payment was verified with the gateway and the order recorded as paid. Fires once per
			 * order (the claim guarantees it), so it is safe to hang commission or fulfilment logic on.
			 *
			 * @param WC_Order $order The order.
			 * @param string   $pi    The PaymentIntent id.
			 * @param array    $data  The gateway's status data.
			 */
			do_action( 'hcp_payment_verified', $order, $pi, $data );

			return self::result( self::STATE_VERIFIED );
		} catch ( \Throwable $e ) {
			// Give the claim back so the next ping, poll or cron run can try again. payment_complete
			// is safe to repeat: an order that is already paid skips it.
			HCP_Claims::release( $order_id );
			HCP_Log::error( sprintf( 'Finalizing order %d failed: %s', $order_id, $e->getMessage() ) );
			return self::result( self::STATE_REVIEW, 'Finalizing failed: ' . $e->getMessage(), true );
		}
	}

	/**
	 * After a cancelled order is brought back to paid, report anything that could not be
	 * re-reserved (stock that sold out in between, a coupon now over its limit).
	 *
	 * @param WC_Order $order Order.
	 * @return string[]
	 */
	private static function check_reinstatement( $order ) {
		$problems = array();

		foreach ( $order->get_items() as $item ) {
			if ( ! is_callable( array( $item, 'get_product' ) ) ) {
				continue;
			}
			$product = $item->get_product();
			if ( ! $product || ! $product->managing_stock() ) {
				continue;
			}
			$stock = $product->get_stock_quantity();
			if ( null !== $stock && $stock < 0 && ! $product->backorders_allowed() ) {
				$problems[] = sprintf( '"%s" is now out of stock (stock %d): it sold out after the cancellation', $product->get_name(), $stock );
			}
		}

		foreach ( $order->get_coupon_codes() as $code ) {
			$coupon = new WC_Coupon( $code );
			$limit  = (int) $coupon->get_usage_limit();
			if ( $limit > 0 && (int) $coupon->get_usage_count() > $limit ) {
				$problems[] = sprintf( 'coupon %s is now over its usage limit', $code );
			}
		}

		return $problems;
	}

	/**
	 * @param WC_Order $order Order.
	 * @param string   $text  Message.
	 */
	private static function notify_admin( $order, $text ) {
		$to = get_option( 'admin_email' );
		if ( ! $to ) {
			return;
		}
		wp_mail(
			$to,
			sprintf( '[%s] Payment gateway: order #%s needs review', wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ), $order->get_order_number() ),
			$text . "\n\n" . $order->get_edit_order_url()
		);
	}

	// -----------------------------------------------------------------------------------------
	// A failed attempt
	// -----------------------------------------------------------------------------------------

	/**
	 * A card was declined on the payment page. The customer can retry on the very same payment, so
	 * nothing is cancelled: the order stays as it is and gets a note. If the retry succeeds, the
	 * normal path finalizes it; if the customer walks away, WooCommerce's own unpaid-order timer
	 * cancels it, and a late payment is reinstated.
	 *
	 * @param WC_Order $order Order.
	 * @return array
	 */
	public static function handle_failed( $order ) {
		if ( HCP_Claims::is_done( $order->get_id() ) || $order->is_paid() ) {
			return self::result( self::STATE_VERIFIED );
		}

		$detail = '';
		$pi     = (string) $order->get_meta( self::META_PI );
		if ( '' !== $pi ) {
			$res = HCP_Client::from_settings()->status( $pi );
			if ( $res['ok'] && ! empty( $res['data']['lastPaymentError'] ) ) {
				$err    = $res['data']['lastPaymentError'];
				$parts  = array_filter( array( isset( $err['declineCode'] ) ? $err['declineCode'] : '', isset( $err['code'] ) ? $err['code'] : '' ) );
				$detail = $parts ? ' (' . implode( ' / ', $parts ) . ')' : '';
			}
		}

		$order->add_order_note( 'A payment attempt was declined on the secure payment page' . $detail . '. The customer can try again on the same payment; the order is left as it is.' );
		return self::result( self::STATE_NOT_COMPLETED );
	}

	// -----------------------------------------------------------------------------------------
	// Refund sync
	// -----------------------------------------------------------------------------------------

	/**
	 * Keeps the order in step with a refund issued from the Stripe dashboard. As with every ping, the
	 * body is not trusted: the refunded amount is re-read from the gateway.
	 *
	 * A full refund marks the order refunded. A partial refund only leaves an internal note, since
	 * what to do about the goods is a human decision.
	 *
	 * @param WC_Order $order Order.
	 * @return array array( 'error' => string|null, 'action' => 'refunded'|'partial_noted'|'none' )
	 */
	public static function sync_refund( $order ) {
		$pi = (string) $order->get_meta( self::META_PI );
		if ( '' === $pi ) {
			return array(
				'error'  => 'No payment reference on this order.',
				'action' => 'none',
			);
		}

		$res = HCP_Client::from_settings()->status( $pi );
		if ( ! $res['ok'] ) {
			return array(
				'error'  => 'Could not reach the gateway: ' . $res['error'],
				'action' => 'none',
			);
		}

		$data  = $res['data'];
		$named = isset( $data['metadata']['orderId'] ) ? (string) $data['metadata']['orderId'] : '';
		if ( $named !== (string) $order->get_id() ) {
			HCP_Log::error( sprintf( 'Refund sync mismatch: order %d, payment belongs to "%s".', $order->get_id(), $named ) );
			return array(
				'error'  => null,
				'action' => 'none',
			);
		}

		$refunded = isset( $data['amountRefunded'] ) ? (int) $data['amountRefunded'] : 0;
		$amount   = isset( $data['amount'] ) ? (int) $data['amount'] : 0;
		$currency = isset( $data['currency'] ) ? (string) $data['currency'] : $order->get_currency();

		if ( ! isset( $data['status'] ) || 'succeeded' !== $data['status'] || $refunded <= 0 ) {
			return array(
				'error'  => null,
				'action' => 'none',
			);
		}

		if ( $refunded >= $amount ) {
			return array(
				'error'  => null,
				'action' => self::apply_full_refund( $order, $refunded, $currency ),
			);
		}

		// Partial: a note, once per amount, and no status change.
		if ( (int) $order->get_meta( self::META_PARTIAL ) === $refunded ) {
			return array(
				'error'  => null,
				'action' => 'none',
			);
		}
		$note = sprintf(
			'Partial refund of %s (of %s) was issued in Stripe. Order status left unchanged.',
			HCP_Money::format( $refunded, $currency ),
			HCP_Money::format( $amount, $currency )
		);
		if ( self::affiliate_tracking_active() ) {
			$note .= ' Affiliate tracking is active: to adjust any affiliate commission for this refund, also record it on this order in WooCommerce (Refund, then "Refund manually").';
		}
		$order->add_order_note( $note );
		$order->update_meta_data( self::META_PARTIAL, $refunded );
		$order->save();
		return array(
			'error'  => null,
			'action' => 'partial_noted',
		);
	}

	/**
	 * @param WC_Order $order    Order.
	 * @param int      $refunded Refunded amount, minor units.
	 * @param string   $currency Currency.
	 * @return string 'refunded' or 'none'.
	 */
	private static function apply_full_refund( $order, $refunded, $currency ) {
		if ( $order->has_status( 'refunded' ) ) {
			return 'none';
		}

		$text = sprintf( 'Fully refunded in Stripe (%s).', HCP_Money::format( $refunded, $currency ) );

		// A cancelled order has already released its stock, coupon and points, and has no
		// cancelled -> refunded step. Only record it.
		if ( $order->has_status( 'cancelled' ) ) {
			if ( ! $order->get_meta( '_hcp_refund_noted' ) ) {
				$order->add_order_note( $text . ' The order was already cancelled, so its status was left unchanged.' );
				$order->update_meta_data( '_hcp_refund_noted', 'yes' );
				$order->save();
			}
			return 'none';
		}

		// Paid and fully refunded before this order was ever confirmed here: record it as refunded
		// without confirming it (no stock movement, no "processing" email) and make sure a late
		// confirmation can never bring it back.
		if ( ! $order->is_paid() ) {
			$order->update_status( 'refunded', $text . ' It was refunded before the order was confirmed, so it was never marked paid.' );
			return 'refunded';
		}

		try {
			$remaining = (float) $order->get_remaining_refund_amount();
			if ( $remaining > 0 ) {
				wc_create_refund(
					array(
						'amount'         => $remaining,
						'reason'         => 'Refunded in Stripe (payment gateway)',
						'order_id'       => $order->get_id(),
						'refund_payment' => false, // The money has already been returned in Stripe.
						'restock_items'  => false, // Restocking is a decision for a person.
					)
				);
			}
		} catch ( \Throwable $e ) {
			HCP_Log::error( sprintf( 'Could not create the refund record on order %d: %s', $order->get_id(), $e->getMessage() ) );
		}

		$order = wc_get_order( $order->get_id() );
		if ( ! $order->has_status( 'refunded' ) ) {
			$order->update_status( 'refunded', $text );
		} else {
			$order->add_order_note( $text );
		}
		return 'refunded';
	}

	// -----------------------------------------------------------------------------------------
	// Safety net
	// -----------------------------------------------------------------------------------------

	/**
	 * The last line of defence against a payment that was taken but never recorded (the shop was
	 * down when the ping fired, and the customer never came back). Re-checks the orders on the
	 * work queue (HCP_Queue). It only ever asks the gateway; it never assumes.
	 *
	 * Designed so a pile of abandoned checkouts can never hide a paid order:
	 *  - newest first (a late payment is far likelier on a recent order);
	 *  - an order that is still unpaid is looked at less and less often (15 min, 30 min, 1 h, 3 h,
	 *    6 h, 12 h, then daily), and orders waiting out their delay are skipped, so each run reaches
	 *    orders it has not seen yet instead of re-checking the same ones;
	 *  - if the gateway itself is down, it stops after a few failures instead of hammering it, and
	 *    does not count those misses against the orders.
	 */
	public static function reconcile() {
		if ( ! function_exists( 'wc_get_order' ) ) {
			return;
		}

		$now         = time();
		$unreachable = 0;

		foreach ( HCP_Queue::due( 25, $now ) as $order_id ) {
			$order = wc_get_order( $order_id );

			// Anything that no longer needs watching leaves the queue: gone, paid some other way,
			// refunded, or held for a person.
			if (
				! $order
				|| HCP_GATEWAY_ID !== $order->get_payment_method()
				|| ! in_array( $order->get_status(), array( 'pending', 'failed', 'cancelled' ), true )
				|| HCP_Claims::is_done( $order_id )
			) {
				HCP_Queue::remove( $order_id );
				continue;
			}

			$result = self::sync_order( $order, 'reconciliation' );
			HCP_Log::debug( sprintf( 'Reconciled order %d: %s', $order_id, $result['state'] ) );

			if ( ! empty( $result['retry'] ) ) {
				// The gateway could not be reached (or another process holds the order). That says
				// nothing about this order, so it is not held back, and a down gateway ends the run.
				if ( ++$unreachable >= 3 ) {
					break;
				}
				continue;
			}
			$unreachable = 0;

			if ( self::STATE_VERIFIED === $result['state'] ) {
				HCP_Queue::remove( $order_id );
				continue;
			}

			// Still unpaid: look again later, and less often each time.
			HCP_Queue::defer( $order_id, $now );
		}

		HCP_Queue::purge( $now );
	}
}
