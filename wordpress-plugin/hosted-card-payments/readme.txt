=== Hosted Card Payments for WooCommerce ===
Contributors: hostedcardpayments
Tags: woocommerce, payments, stripe, checkout, gateway
Requires at least: 6.0
Tested up to: 6.8
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Take card payments on a secure hosted payment page. Orders are only marked paid after the payment has been verified directly with the gateway.

== Description ==

At checkout the customer is sent to the secure payment page to pay by card or wallet, then returned to the order confirmation. Card details are entered on Stripe's secure fields and never touch this site.

What makes it safe to rely on:

* **Never trusts a redirect or a webhook alone.** Every order is checked against the gateway's own record of the payment (which reads straight from Stripe) before it is marked paid. The amount, currency and order reference are all checked.
* **The confirmation page asks first.** It shows a calm "confirming" state while it checks, and it never tells a customer "you have not been charged" when a check merely failed or timed out.
* **One payment per order.** A retried checkout (for example after a declined card) reuses the order's payment. If a replacement is ever needed, the old one is cancelled first.
* **Processed exactly once.** A webhook, the confirmation page, the scheduled check and an admin action can all try to finalize the same order at the same moment; only one of them does the work, so stock, emails and affiliate commissions are never doubled.
* **Late payments are not lost.** If an order was cancelled (for example by WooCommerce's unpaid-order timer) but the customer then pays, the order is brought back to paid and anything that could not be re-reserved is flagged for a person.
* **Refunds stay in step.** A full refund made in Stripe marks the order refunded (with a real WooCommerce refund record). A partial refund only leaves an order note.
* **A safety net.** Every fifteen minutes the plugin re-checks recent unpaid orders that hold a payment, in case the shop was down when the gateway's webhook fired.

Works with the block-based checkout and the classic checkout, and with High-Performance Order Storage.

== Installation ==

1. In WordPress go to Plugins > Add New > Upload Plugin, choose the zip, and activate it. WooCommerce must be active.
2. Go to WooCommerce > Settings > Payments > Hosted Card Payments.
3. Enter the Gateway URL and the Shared secret (the same value as GATEWAY_API_SECRET on the gateway). The top of the screen shows whether the connection works and whether Stripe is in test or live mode.
4. On the gateway, set STORE_WEBHOOK_URL to the webhook address shown on the settings screen.
5. Tick Enable, and place a test order using Stripe's test cards before going live.

To remove it, deactivate and delete the plugin. Deleting removes the plugin's own settings and table; orders and their notes are left alone.

== Frequently Asked Questions ==

= How do refunds work? =

Issue refunds in the Stripe dashboard. A full refund marks the order refunded here; a partial refund adds a note for you to act on. A refund recorded only inside WooCommerce does not move money.

= Does it work with affiliate plugins? =

Yes. The plugin only uses WooCommerce's own order lifecycle (real status changes and real refund records), exactly once per order, so affiliate plugins that follow order statuses (Affiliatly, AffiliateWP, YITH, SliceWP and others) work as they do with any other gateway. Two hooks are available to integrations: `hcp_payment_verified` and `hcp_order_reinstated`.

= A payment shows "needs review" =

Open the order and read its notes. It means the money arrived but something needs a person: a different amount than the order, or an item that sold out while the order was cancelled.

== Changelog ==

= 1.0.0 =
* First release.
