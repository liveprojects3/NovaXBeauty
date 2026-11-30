// End-to-end test of the payment gateway routes against a fake Stripe (no keys, no network).
// Starts a fake Stripe (4111) and a fake PURE store listener (4112) itself. The gateway must already be running
// on port 3100 as a production build, pointed at them:
//
//   npm run build
//   Environment for `npx next start -p 3100` (fixture values, no real keys):
//     PURE_STORE_NAME=PURE
//     STRIPE_SECRET_KEY=sk_test_fixture
//     NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_fixture
//     STRIPE_WEBHOOK_SECRET=whsec_test_fixture_only_not_a_real_secret
//     STRIPE_API_BASE_URL=http://127.0.0.1:4111                       (honoured only for sk_test_ keys)
//     PURE_STORE_URL=http://localhost:3000
//     PURE_STORE_WEBHOOK_URL=http://127.0.0.1:4112/hook
//     PURE_GATEWAY_API_SECRET=aaaa...  (64 x "a")
//     PURE_GATEWAY_WEBHOOK_SECRET=bbbb...  (64 x "b")
//     NEXT_PUBLIC_SITE_URL=http://localhost:3100
//
//   Then: npm run test:gateway
import http from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";
import { startFakeStripe } from "./fake-stripe.mjs";

const GW = "http://localhost:3100";
const API = "a".repeat(64);
const WH = "b".repeat(64);
const STRIPE_WHSEC = "whsec_test_fixture_only_not_a_real_secret";

let pass = 0, fail = 0;
const check = (name, ok, extra = "") => {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  -> " + extra : ""}`);
};

const stripe = await startFakeStripe(4111);

// Fake PURE webhook listener: records the confirmations and verifies the signature exactly like PURE will.
const pings = [];
const store = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", () => {
    const header = req.headers["x-pure-gateway-signature"] ?? "";
    const m = /^t=(\d{10}),v1=([a-f0-9]{64})$/.exec(header);
    let valid = false;
    if (m) {
      const expected = createHmac("sha256", WH).update(`${m[1]}.`).update(raw).digest();
      valid = timingSafeEqual(expected, Buffer.from(m[2], "hex")) && Math.abs(Date.now() / 1000 - Number(m[1])) < 300;
    }
    pings.push({ valid, body: JSON.parse(raw || "{}") });
    res.writeHead(storeStatus).end("ok");
  });
});
let storeStatus = 200;
await new Promise((r) => store.listen(4112, "127.0.0.1", r));

const post = (path, body, headers = {}) =>
  fetch(GW + path, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
const auth = { Authorization: `Bearer ${API}` };
const good = { orderId: "11111111-2222-4333-8444-555555555555", orderNumber: "7013", amountCents: 12995, currency: "usd", returnUrl: "http://localhost:3000/pay.html?invoice=11111111-2222-4333-8444-555555555555" };

/* ---- auth + validation ---- */
check("create without auth -> 401", (await post("/api/payments/create", good)).status === 401);
check("create with wrong secret -> 401", (await post("/api/payments/create", good, { Authorization: "Bearer nope" })).status === 401);
check("status without auth -> 401", (await post("/api/payments/status", { paymentIntentId: "pi_abcdef123" })).status === 401);
for (const [name, patch] of [
  ["missing orderId", { orderId: undefined }],
  ["bad orderId chars", { orderId: "bad id!" }],
  ["float amount", { amountCents: 129.95 }],
  ["amount below minimum", { amountCents: 49 }],
  ["amount above maximum", { amountCents: 100_000_000 }],
  ["non-usd currency", { currency: "cad" }],
  ["return url on another site", { returnUrl: "https://evil.example/steal" }],
  ["return url not a url", { returnUrl: "javascript:alert(1)" }],
]) {
  const r = await post("/api/payments/create", { ...good, ...patch }, auth);
  check(`create rejects ${name} -> 400`, r.status === 400, String(r.status));
}
check("create rejects non-JSON body -> 400", (await post("/api/payments/create", "not json", auth)).status === 400);
check("no payment was created by any rejected call", stripe.intents.size === 0, `intents=${stripe.intents.size}`);

/* ---- create ---- */
const r1 = await post("/api/payments/create", good, auth);
const c1 = await r1.json();
check("create ok -> 200 with paymentIntentId + payUrl", r1.status === 200 && /^pi_/.test(c1.paymentIntentId) && c1.payUrl === `http://localhost:3100/pay?pi=${c1.paymentIntentId}`, JSON.stringify(c1));
const pi = stripe.intents.get(c1.paymentIntentId);
check("amount + currency stored exactly", pi.amount === 12995 && pi.currency === "usd");
check("description names the real seller (PURE), not NovaXBeauty", /^PURE order 7013$/.test(pi.description), pi.description);
check("metadata holds only the order id + order number + return position (no store id)", pi.metadata.orderId === good.orderId && pi.metadata.orderNumber === "7013" && !("storeId" in pi.metadata) && Object.keys(pi.metadata).sort().join() === "orderId,orderNumber,returnOrigin,returnPath", JSON.stringify(Object.keys(pi.metadata)));
check("store address is NOT stored (only an index + path)", pi.metadata.returnOrigin === "0" && pi.metadata.returnPath === "/pay.html?invoice=11111111-2222-4333-8444-555555555555" && !JSON.stringify(pi.metadata).includes("localhost"));

const r2 = await post("/api/payments/create", good, auth);
const c2 = await r2.json();
check("same request again -> same PaymentIntent (idempotent)", c2.paymentIntentId === c1.paymentIntentId);
const r3 = await post("/api/payments/create", { ...good, amountCents: 5000 }, auth);
const c3 = await r3.json();
check("same order, different amount -> a different PaymentIntent", c3.paymentIntentId && c3.paymentIntentId !== c1.paymentIntentId);
stripe.setStatus(c3.paymentIntentId, "canceled");
const r4 = await post("/api/payments/create", { ...good, amountCents: 5000 }, auth);
const c4 = await r4.json();
check("replay of a canceled intent -> a fresh PaymentIntent", c4.paymentIntentId && c4.paymentIntentId !== c3.paymentIntentId);

/* ---- status ---- */
const s1 = await (await post("/api/payments/status", { paymentIntentId: c1.paymentIntentId }, auth)).json();
check("status before paying", s1.status === "requires_payment_method" && s1.amount === 12995 && s1.chargeId === null && s1.paidAt === null && s1.metadata.orderId === good.orderId, JSON.stringify(s1));
check("status only exposes safe metadata (no return path)", !("returnPath" in s1.metadata) && !("returnOrigin" in s1.metadata));
check("status rejects malformed id -> 400", (await post("/api/payments/status", { paymentIntentId: "../etc" }, auth)).status === 400);
check("status for unknown id -> 404", (await post("/api/payments/status", { paymentIntentId: "pi_doesnotexist1" }, auth)).status === 404);
stripe.pay(c1.paymentIntentId);
const s2 = await (await post("/api/payments/status", { paymentIntentId: c1.paymentIntentId }, auth)).json();
check("status after paying", s2.status === "succeeded" && /^ch_/.test(s2.chargeId) && !!s2.paidAt && s2.amountRefunded === 0, JSON.stringify(s2));
// a payment that was not opened through /api/payments/create (no order reference / return position) must not be readable
stripe.intents.set("pi_foreign000001", { id: "pi_foreign000001", object: "payment_intent", amount: 100, currency: "usd", status: "succeeded", metadata: { app: "something-else" }, livemode: false, latest_charge: null });
check("a payment this site did not open for the store is not readable -> 404", (await post("/api/payments/status", { paymentIntentId: "pi_foreign000001" }, auth)).status === 404);

/* ---- pages ---- */
const page = async (path) => (await (await fetch(GW + path)).text()).replace(/<!-- -->/g, "");
const html0 = await page("/pay");
check("/pay with no reference -> 'incomplete' screen", html0.includes("This payment link is incomplete"));
const html1 = await page("/pay?pi=pi_doesnotexist1");
check("/pay with unknown reference -> 'can't find' screen", html1.includes("find this payment"));
const fresh = await (await post("/api/payments/create", { ...good, orderId: "99999999-2222-4333-8444-555555555555", amountCents: 4200 }, auth)).json();
const htmlReady = await page(`/pay?pi=${fresh.paymentIntentId}`);
check("/pay shows the seller (PURE), the order and the exact total before any card field", htmlReady.includes("Pay PURE") && htmlReady.includes("#7013") && htmlReady.includes("$42.00") && htmlReady.includes("Seller"), "");
check("/pay says the page is operated by NovaXBeauty for PURE orders", htmlReady.includes("operated by NovaXBeauty to collect payment for PURE orders"));
check("/pay never exposes the store's own address or secrets", !htmlReady.includes(API) && !htmlReady.includes(WH));
check("/pay renders the card form (client secret present for Stripe.js)", htmlReady.includes("_secret_") || htmlReady.includes("Payment details"));
const htmlPaid = await page(`/pay?pi=${c1.paymentIntentId}`);
check("/pay for an already paid payment shows 'already paid', no second card form", htmlPaid.includes("already paid") && !htmlPaid.includes("Payment details"));
const htmlCanceled = await page(`/pay?pi=${c3.paymentIntentId}`);
check("/pay for a canceled payment shows 'canceled'", htmlCanceled.includes("was canceled"));
const ret = await page(`/return?pi=${c1.paymentIntentId}&payment_intent=${c1.paymentIntentId}&redirect_status=succeeded`);
check("/return for a paid payment -> confirmed + 'Paid to PURE' + total", ret.includes("Payment confirmed") && ret.includes("Paid to") && ret.includes("$129.95"));
check("/return sends the customer back via the registered store origin", ret.includes("localhost:3000/pay.html") && ret.includes("payment_intent=" + c1.paymentIntentId));
const retTamper = await page(`/return?pi=${c1.paymentIntentId}&payment_intent=pi_other00000001`);
check("/return with disagreeing references -> unknown (tamper guard)", retTamper.includes("find this payment"));
const retFail = await page(`/return?pi=${fresh.paymentIntentId}`);
check("/return for an unpaid payment -> 'didn't go through'", retFail.includes("didn’t go through") || retFail.includes("go through"));
const retNone = await page("/return");
check("/return with nothing -> unknown", retNone.includes("find this payment"));

/* ---- this site tells the store itself, from its own return page, without any Stripe webhook ---- */
await new Promise((r) => setTimeout(r, 1500));
check("the return page of a paid payment confirmed it to the store (signed, with the real facts from Stripe)",
  pings.length >= 1 && pings.every((p) => p.valid) && pings[0].body.orderId === good.orderId && pings[0].body.paymentIntentId === c1.paymentIntentId && pings[0].body.eventType === "succeeded"
  && pings[0].body.payment.status === "succeeded" && pings[0].body.payment.amount === 12995 && pings[0].body.payment.currency === "usd" && /^ch_/.test(pings[0].body.payment.chargeId)
  && pings[0].body.payment.metadata.orderId === good.orderId && pings[0].body.payment.amountRefunded === 0 && pings[0].body.payment.livemode === false, JSON.stringify(pings[0]?.body));
check("reopening the pay link of a paid payment also confirms it (idempotent for the store)", pings.length >= 2);
const beforeUnpaid = pings.length;
await page(`/return?pi=${fresh.paymentIntentId}`);
await new Promise((r) => setTimeout(r, 1000));
check("an unpaid payment's return page tells the store nothing", pings.length === beforeUnpaid);
pings.length = 0;

/* ---- webhook (Stripe -> gateway -> signed confirmation to PURE) ---- */
const event = (type, object) => JSON.stringify({ id: "evt_test", object: "event", type, data: { object }, api_version: "2025-01-01", created: 1763900000, livemode: false, pending_webhooks: 1, request: { id: null, idempotency_key: null } });
const sign = (payload, secret = STRIPE_WHSEC, t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex")}`;
const sendWh = (payload, sig) => fetch(GW + "/api/webhooks/stripe", { method: "POST", headers: { "stripe-signature": sig, "Content-Type": "application/json" }, body: payload });

const evBad = event("payment_intent.succeeded", { id: c1.paymentIntentId, object: "payment_intent", metadata: pi.metadata });
check("webhook with bad signature -> 400", (await sendWh(evBad, sign(evBad, "whsec_wrong".padEnd(40, "x")))).status === 400);
check("webhook with no signature -> 400", (await sendWh(evBad, "")).status === 400);
check("bad webhook did not tell the store anything", pings.length === 0);

const evOk = event("payment_intent.succeeded", { id: c1.paymentIntentId, object: "payment_intent", metadata: pi.metadata });
const wOk = await sendWh(evOk, sign(evOk));
check("valid webhook -> 200", wOk.status === 200);
check("the webhook made this site confirm the payment to the store with a VALID signed body incl. Stripe facts", pings.length === 1 && pings[0].valid && pings[0].body.orderId === good.orderId && pings[0].body.paymentIntentId === c1.paymentIntentId && pings[0].body.eventType === "succeeded" && pings[0].body.payment.status === "succeeded" && pings[0].body.payment.amount === 12995, JSON.stringify(pings[0]));

stripe.intents.set("pi_foreign000002", { id: "pi_foreign000002", object: "payment_intent", amount: 500, currency: "usd", status: "succeeded", metadata: { app: "another-integration" }, livemode: false, latest_charge: null });
const evForeign = event("payment_intent.succeeded", { id: "pi_foreign000002", object: "payment_intent", metadata: { app: "another-integration" } });
check("a payment of another integration in the same Stripe account is acknowledged and NOT passed to the store", (await sendWh(evForeign, sign(evForeign))).status === 200 && pings.length === 1);
const evUnknown = event("payment_intent.succeeded", { id: "pi_sampleFromSendTestEvent", object: "payment_intent", metadata: {} });
check("a payment Stripe has no record of (the sample from 'Send test event') is acknowledged with 200, not retried, and not passed to the store", (await sendWh(evUnknown, sign(evUnknown))).status === 200 && pings.length === 1);
const evFailed = event("payment_intent.payment_failed", { id: c1.paymentIntentId, object: "payment_intent", metadata: pi.metadata });
check("payment_failed is acknowledged and nothing is sent (not used)", (await sendWh(evFailed, sign(evFailed))).status === 200 && pings.length === 1);

storeStatus = 503;
const evRetry = event("payment_intent.succeeded", { id: c1.paymentIntentId, object: "payment_intent", metadata: pi.metadata });
check("store outage -> 503 so Stripe retries", (await sendWh(evRetry, sign(evRetry))).status === 503);
storeStatus = 200;

stripe.pay(c1.paymentIntentId, { amountRefunded: 12995 });
const evRefund = event("charge.refunded", { id: "ch_x", object: "charge", payment_intent: c1.paymentIntentId });
check("charge.refunded -> 200 and a 'refunded' confirmation carrying the refunded amount", (await sendWh(evRefund, sign(evRefund))).status === 200 && pings.at(-1).body.eventType === "refunded" && pings.at(-1).valid && pings.at(-1).body.payment.amountRefunded === 12995, JSON.stringify(pings.at(-1)?.body));

console.log(`\n${pass} passed, ${fail} failed`);
await stripe.close();
store.close();
process.exit(fail ? 1 : 0);
