/**
 * Registers "Hosted Card Payments" as a payment method on the block-based checkout.
 * Plain JavaScript on purpose: there is no build step to maintain.
 */
( function () {
	'use strict';

	var registry = window.wc && window.wc.wcBlocksRegistry;
	var settingsApi = window.wc && window.wc.wcSettings;
	var element = window.wp && window.wp.element;
	var htmlEntities = window.wp && window.wp.htmlEntities;

	if ( ! registry || ! settingsApi || ! element || ! htmlEntities ) {
		return;
	}

	var createElement = element.createElement;
	var decode = htmlEntities.decodeEntities;
	var settings = settingsApi.getSetting( 'hosted_card_data', {} );

	var title = decode( settings.title || 'Credit / Debit Card' );
	var description = decode( settings.description || '' );

	var Label = function ( props ) {
		var PaymentMethodLabel = props.components.PaymentMethodLabel;
		return createElement( PaymentMethodLabel, { text: title } );
	};

	var Content = function () {
		return description ? createElement( 'div', null, description ) : null;
	};

	registry.registerPaymentMethod( {
		name: 'hosted_card',
		label: createElement( Label, null ),
		content: createElement( Content, null ),
		edit: createElement( Content, null ),
		canMakePayment: function () {
			return true;
		},
		ariaLabel: title,
		supports: {
			features: settings.supports || [ 'products' ],
		},
	} );
} )();
