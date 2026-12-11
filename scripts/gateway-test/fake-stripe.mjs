// A tiny fake Stripe API for testing the gateway routes without keys or network.
// Implements just: POST /v1/payment_intents, GET /v1/payment_intents/:id, POST /v1/payment_intents/:id (cancel / test helper)
import http from "node:http";
import { randomBytes } from "node:crypto";

export function startFakeStripe(port) {
  const intents = new Map(); // id -> object
  const idem = new Map(); // idempotency key -> id
  const log = [];

  const parseForm = (body) => {
    const out = {};
    for (const [k, v] of new URLSearchParams(body)) {
      const m = k.match(/^metadata\[(.+)\]$/);
      if (m) (out.metadata ??= {})[m[1]] = v;
      else out[k] = v;
    }
    return out;
  };

  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const url = new URL(req.url, "http://x");
      const send = (status, obj) => {
        res.writeHead(status, { "Content-Type": "application/json", "Request-Id": "req_fake" });
        res.end(JSON.stringify(obj));
      };
      log.push(`${req.method} ${url.pathname}`);
      const m = url.pathname.match(/^\/v1\/payment_intents(?:\/(pi_[A-Za-z0-9_]+)(\/cancel)?)?$/);
      if (!m) return send(404, { error: { type: "invalid_request_error", message: "unknown", code: "resource_missing" } });
      const id = m[1];
      const isCancel = !!m[2];

      if (req.method === "POST" && !id) {
        const key = req.headers["idempotency-key"];
        if (key && idem.has(key)) return send(200, intents.get(idem.get(key)));
        const f = parseForm(raw);
        const pi = "pi_" + randomBytes(8).toString("hex");
        const obj = {
          id: pi,
          object: "payment_intent",
          amount: Number(f.amount),
          currency: f.currency,
          status: "requires_payment_method",
          client_secret: pi + "_secret_" + randomBytes(6).toString("hex"),
          description: f.description,
          metadata: f.metadata ?? {},
          livemode: false,
          latest_charge: null,
        };
        intents.set(pi, obj);
        if (key) idem.set(key, pi);
        return send(200, obj);
      }

      if (req.method === "POST" && id && isCancel) {
        const obj = intents.get(id);
        if (!obj) return send(404, { error: { type: "invalid_request_error", message: "No such payment_intent", code: "resource_missing" } });
        obj.status = "canceled";
        return send(200, obj);
      }

      if (req.method === "GET" && id) {
        const obj = intents.get(id);
        if (!obj) return send(404, { error: { type: "invalid_request_error", message: "No such payment_intent", code: "resource_missing" } });
        const expand = [...url.searchParams].filter(([k]) => k.startsWith("expand")).map(([, v]) => v);
        const out = { ...obj };
        if (expand.includes("latest_charge") && obj.latest_charge) out.latest_charge = obj._charge;
        delete out._charge;
        return send(200, out);
      }
      return send(400, { error: { message: "unsupported in fake" } });
    });
  });

  return new Promise((resolve) =>
    server.listen(port, "127.0.0.1", () =>
      resolve({
        intents,
        log,
        /** test helper: mark a payment as paid, as Stripe would after the customer confirms */
        pay(id, { amountRefunded = 0 } = {}) {
          const pi = intents.get(id);
          pi.status = "succeeded";
          pi.latest_charge = id.replace("pi_", "ch_");
          pi._charge = { id: id.replace("pi_", "ch_"), object: "charge", paid: true, created: 1763900000, amount_refunded: amountRefunded };
        },
        setStatus(id, status) {
          intents.get(id).status = status;
        },
        close: () => new Promise((r) => server.close(r)),
      }),
    ),
  );
}
