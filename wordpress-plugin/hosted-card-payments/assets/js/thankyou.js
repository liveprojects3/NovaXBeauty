/**
 * Order-received page: confirm the payment with the shop (which asks the gateway, which reads
 * Stripe) instead of trusting the order's stored status or the redirect.
 *
 * Rules, learned the hard way:
 *  - The page starts in a calm "confirming" state. It never decides "not paid" from a snapshot.
 *  - Stripe's redirect_status is only a hint about how patient to be. It never marks anything paid.
 *  - Running out of attempts, or failing to reach the shop, is NEVER shown as "you have not been
 *    charged": the customer may well have paid. That message once caused real double payments.
 */
( function () {
	'use strict';

	var cfg = window.HCP_THANKYOU;
	if ( ! cfg ) {
		return;
	}

	var CHECK_INTERVAL_MS = 2500;
	var query = new URLSearchParams( window.location.search );
	var redirectSaysPaid = query.get( 'redirect_status' ) === 'succeeded';
	// Be patient when Stripe says it succeeded: the confirmation may simply not have landed yet.
	var maxAttempts = redirectSaysPaid ? 12 : 3;

	var ICONS = {
		spinner: '<span class="hcp-spinner" aria-hidden="true"></span>',
		clock:
			'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
		alert:
			'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2.5 20h19L12 3z"/><path d="M12 10v4M12 17.5v.01"/></svg>',
		check:
			'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
	};

	// Copy for every state. None of it ever asserts "you have not been charged".
	var COPY = {
		confirming: {
			icon: 'spinner',
			title: 'Confirming your payment…',
			text: 'Hang tight — we’re confirming your payment. This usually takes a few seconds. Please don’t close this page or pay again.',
		},
		processing: {
			icon: 'clock',
			title: 'Payment processing',
			text: 'Your payment is still being processed. You’ll receive a confirmation email as soon as it’s complete — there’s no need to pay again.',
		},
		needs_review: {
			icon: 'alert',
			title: 'We’re verifying your payment',
			text: 'We couldn’t confirm your payment automatically yet. If you were charged, please don’t pay again — we’ll get this sorted for you.',
		},
		not_completed: {
			icon: 'alert',
			title: 'Payment not completed',
			text: 'We haven’t received your payment for this order yet, so it hasn’t shipped. Your order is saved, so you can pick up right where you left off.',
		},
		verified: {
			icon: 'check',
			title: 'Payment confirmed',
			text: 'Thank you — your payment has been received and your order is confirmed.',
		},
	};

	var panel = document.createElement( 'section' );
	panel.setAttribute( 'role', 'status' );
	panel.setAttribute( 'aria-live', 'polite' );

	function mount() {
		var classic = document.querySelector( '.woocommerce-order' );
		var block = document.querySelector( '.wp-block-woocommerce-order-confirmation-status' );
		if ( classic ) {
			classic.insertBefore( panel, classic.firstChild );
		} else if ( block && block.parentNode ) {
			block.parentNode.insertBefore( panel, block );
		} else {
			( document.querySelector( 'main' ) || document.body ).insertBefore( panel, ( document.querySelector( 'main' ) || document.body ).firstChild );
		}
	}

	// WooCommerce prints its own "Thank you..." line from the server, before any check has run. Keep
	// it in step with the panel so the page never contradicts itself: the standard sentence once the
	// payment is verified, our "confirming" sentence while waiting, and nothing at all when the
	// panel is already saying something more specific (processing, needs review, not completed).
	function syncReceivedText( state ) {
		var nodes = document.querySelectorAll( '.woocommerce-thankyou-order-received, .wc-block-order-confirmation-status > p, .wc-block-order-confirmation-status-description' );
		Array.prototype.forEach.call( nodes, function ( node ) {
			if ( ! node.getAttribute( 'data-hcp-original' ) ) {
				node.setAttribute( 'data-hcp-original', node.textContent );
			}
			if ( state === 'verified' ) {
				node.textContent = cfg.receivedText || node.getAttribute( 'data-hcp-original' );
				node.style.display = '';
			} else if ( state === 'confirming' ) {
				node.textContent = node.getAttribute( 'data-hcp-original' );
				node.style.display = '';
			} else {
				node.style.display = 'none';
			}
		} );
	}

	// WooCommerce's order table was rendered before any check ran, so it offers "Pay" and "Cancel" for
	// an order it thinks is unpaid. While a payment is being confirmed (or is already confirmed) neither
	// should be offered: Cancel on an order whose payment is mid-flight is just asking for trouble.
	// They come back only when the gateway says nothing was paid, next to our own "Try payment again".
	function syncActions( state ) {
		var links = document.querySelectorAll( '.woocommerce-order a.pay, .woocommerce-order a.cancel' );
		Array.prototype.forEach.call( links, function ( link ) {
			var show = state === 'not_completed';
			link.style.display = show ? '' : 'none';
			var row = link.closest( 'tr' );
			if ( row ) {
				var anyShown = Array.prototype.some.call( row.querySelectorAll( 'a.pay, a.cancel' ), function ( a ) {
					return a.style.display !== 'none';
				} );
				row.style.display = anyShown ? '' : 'none';
			}
		} );
	}

	function render( state ) {
		var copy = COPY[ state ] || COPY.confirming;
		syncReceivedText( state );
		syncActions( state );
		panel.className = 'hcp-panel hcp-state-' + state;
		panel.innerHTML = '';

		var icon = document.createElement( 'div' );
		icon.className = 'hcp-icon';
		icon.innerHTML = ICONS[ copy.icon ];

		var body = document.createElement( 'div' );
		body.className = 'hcp-body';

		var title = document.createElement( 'h2' );
		title.className = 'hcp-title';
		title.textContent = copy.title;

		var text = document.createElement( 'p' );
		text.className = 'hcp-text';
		text.textContent = copy.text;

		body.appendChild( title );
		body.appendChild( text );

		if ( state === 'not_completed' ) {
			var actions = document.createElement( 'div' );
			actions.className = 'hcp-actions';

			var retry = document.createElement( 'a' );
			retry.className = 'hcp-button';
			retry.href = cfg.retryUrl;
			retry.textContent = 'Try payment again';
			actions.appendChild( retry );

			var help = document.createElement( 'p' );
			help.className = 'hcp-help';
			help.appendChild( document.createTextNode( 'If you believe you already paid, please don’t pay again — email ' ) );
			var mail = document.createElement( 'a' );
			mail.href = 'mailto:' + cfg.supportEmail;
			mail.textContent = cfg.supportEmail;
			help.appendChild( mail );
			help.appendChild( document.createTextNode( ' with order #' + cfg.orderNumber + ' and we’ll sort it out.' ) );
			actions.appendChild( help );

			body.appendChild( actions );
		}

		panel.appendChild( icon );
		panel.appendChild( body );
	}

	function sleep( ms ) {
		return new Promise( function ( resolve ) {
			setTimeout( resolve, ms );
		} );
	}

	// One question to the shop. A network failure is a transient problem, not an answer.
	function askOnce() {
		return fetch( cfg.endpoint, {
			method: 'POST',
			credentials: 'same-origin',
			cache: 'no-store',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify( { order_id: cfg.orderId, order_key: cfg.orderKey } ),
		} )
			.then( function ( response ) {
				return response.json();
			} )
			.catch( function () {
				return { state: 'needs_review' };
			} );
	}

	async function verify() {
		var last = 'confirming';

		for ( var attempt = 0; attempt < maxAttempts; attempt++ ) {
			var result = await askOnce();
			var state = result && result.state;

			if ( state === 'verified' ) {
				render( 'verified' );
				return;
			}

			if ( state === 'not_completed' ) {
				// The gateway says nothing was paid. Without a "succeeded" redirect that is a
				// definitive answer. With one, the gateway may just not have caught up yet.
				if ( ! redirectSaysPaid ) {
					render( 'not_completed' );
					return;
				}
				last = 'confirming';
			} else if ( state === 'processing' ) {
				last = 'processing';
			} else if ( state === 'confirming' ) {
				last = 'confirming';
			} else {
				// needs_review, invalid, or an error: keep the calm state while we retry.
				last = 'needs_review';
			}

			render( last === 'needs_review' ? 'confirming' : last );
			if ( attempt < maxAttempts - 1 ) {
				await sleep( CHECK_INTERVAL_MS );
			}
		}

		// Out of attempts without a definitive answer. Never claim "not paid" here.
		render( last === 'confirming' ? 'processing' : last );
	}

	function start() {
		mount();
		render( cfg.initial );
		if ( cfg.initial !== 'verified' ) {
			verify();
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', start );
	} else {
		start();
	}
} )();
