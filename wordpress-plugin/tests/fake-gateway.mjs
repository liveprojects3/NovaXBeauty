// A stand-in for the real payment gateway, for testing the WooCommerce plugin without
// Stripe. It speaks the same contract (create / status / cancel / ping, bearer-secret auth, 404 for
// a PaymentIntent it never made, 409 when cancelling one that moved on) and adds a /__test control
// surface to set a payment's state and to fire the gateway -> shop webhook ping.
//
// The real gateway's own behaviour is covered by the Vitest suite in the repo root; this exists so
// the plugin can be exercised end to end.
import http from 'node:http';

export const SECRET = 'f'.repeat(64);

export function startFakeGateway({ port = 4010, shopWebhookUrl, allowedOrigin }) {
  const intents = new Map();
  const calls = [];
  let counter = 0;
  let failNext = 0; // answer the next N status calls with a 503

  const json = (res, status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };

  const readBody = (req) =>
    new Promise((resolve) => {
      let raw = '';
      req.on('data', (c) => (raw += c));
      req.on('end', () => {
        try {
          resolve(raw ? JSON.parse(raw) : {});
        } catch {
          resolve({});
        }
      });
    });

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    const body = await readBody(req);

    // ---- test control surface (no auth; local only) ----
    if (url.pathname.startsWith('/__test/')) {
      if (url.pathname === '/__test/set') {
        const pi = intents.get(body.id);
        if (!pi) return json(res, 404, { error: 'no such intent' });
        Object.assign(pi, body.patch);
        return json(res, 200, pi);
      }
      if (url.pathname === '/__test/state') {
        return json(res, 200, { intents: Object.fromEntries(intents), calls });
      }
      if (url.pathname === '/__test/reset') {
        intents.clear();
        calls.length = 0;
        failNext = 0;
        return json(res, 200, { ok: true });
      }
      if (url.pathname === '/__test/fail-next') {
        failNext = body.n ?? 1;
        return json(res, 200, { failNext });
      }
      if (url.pathname === '/__test/ping-shop') {
        // The gateway -> shop webhook, exactly as the real Stripe webhook handler sends it.
        const headers = { 'Content-Type': 'application/json' };
        if (body.auth !== 'none') {
          const secret = body.secret ?? SECRET;
          if (body.auth === 'x-header') headers['X-Payment-Gateway-Secret'] = secret;
          else {
            headers.Authorization = `Bearer ${secret}`;
            headers['X-Payment-Gateway-Secret'] = secret;
          }
        }
        try {
          const r = await fetch(shopWebhookUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify({ orderId: String(body.orderId), eventType: body.eventType }),
          });
          return json(res, 200, { status: r.status, body: await r.text() });
        } catch (e) {
          return json(res, 200, { status: 0, error: String(e) });
        }
      }
      return json(res, 404, { error: 'unknown test route' });
    }

    // ---- the gateway API ----
    calls.push({ path: url.pathname, body });
    if (req.headers.authorization !== `Bearer ${SECRET}`) return json(res, 401, { error: 'Unauthorized' });

    if (url.pathname === '/api/payments/ping') {
      return json(res, 200, {
        ok: true,
        gateway: 'fake-gateway',
        stripeConfigured: true,
        livemode: false,
        webhookConfigured: true,
        merchantWebhookConfigured: true,
        currencies: ['usd'],
      });
    }

    if (url.pathname === '/api/payments/create') {
      const { orderId, orderNumber, amount, currency, returnUrl } = body;
      if (!orderId || typeof amount !== 'number' || !(amount > 0) || !currency || !returnUrl) {
        return json(res, 400, { error: 'Missing or invalid fields' });
      }
      if (new URL(returnUrl).origin !== allowedOrigin) return json(res, 400, { error: 'returnUrl must be on a registered origin' });
      const id = `pi_test_${++counter}`;
      intents.set(id, {
        id,
        status: 'requires_payment_method',
        amount: Math.round(amount * 100),
        currency: String(currency).toLowerCase(),
        livemode: false,
        amountRefunded: 0,
        metadata: { gateway: 'fake-gateway', orderId: String(orderId), ...(orderNumber ? { orderNumber: String(orderNumber) } : {}), returnUrl },
      });
      return json(res, 200, { paymentIntentId: id });
    }

    const pi = intents.get(body.paymentIntentId);

    if (url.pathname === '/api/payments/status') {
      if (failNext > 0) {
        failNext--;
        return json(res, 503, { error: 'Service Unavailable' });
      }
      if (!pi) return json(res, 404, { error: 'Not found' });
      const { id, ...rest } = pi;
      return json(res, 200, rest);
    }

    if (url.pathname === '/api/payments/cancel') {
      if (!pi) return json(res, 404, { error: 'Not found' });
      if (pi.status === 'canceled') return json(res, 200, { canceled: true, status: 'canceled' });
      if (!['requires_payment_method', 'requires_confirmation', 'requires_action', 'requires_capture'].includes(pi.status)) {
        return json(res, 409, { canceled: false, status: pi.status });
      }
      pi.status = 'canceled';
      return json(res, 200, { canceled: true, status: 'canceled' });
    }

    return json(res, 404, { error: 'unknown route' });
  });

  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () =>
      resolve({
        port,
        intents,
        calls,
        close: () => new Promise((r) => server.close(() => r())),
      }),
    );
  });
}
