// A long-running test rig: boots WordPress + WooCommerce and the fake gateway ONCE and keeps them
// up, so test runs don't each pay the multi-minute boot.
//
//   terminal 1:  npm run rig            (or: npm run rig:prod, a shop configured like the live one)
//   terminal 2:  npm run test:rig      (and repeat as often as you like)
//
// The plugin is mounted from disk, so edits to its PHP are picked up on the next request.
import http from 'node:http';
import { bootWordPress } from './boot.mjs';
import { SECRET, startFakeGateway } from './fake-gateway.mjs';

export const RIG_PORT = 9500;

const gateway = await startFakeGateway({
  port: 4010,
  shopWebhookUrl: 'http://127.0.0.1:9400/wp-json/hosted-card/v1/webhook',
  allowedOrigin: 'http://127.0.0.1:9400',
});
// --prod mirrors the live shop: HPOS order storage, the Checkout BLOCK on a classic theme (Hello
// Elementor), and customers must be logged in.
const mode = process.argv.includes('--prod') ? 'prod' : 'legacy';
console.log(`Booting the ${mode} rig...`);
const wp = await bootWordPress({ gatewayUrl: 'http://127.0.0.1:4010', secret: SECRET, withAffiliatly: true, mode });

// A tiny local-only door so a test process can run PHP inside the booted site.
const door = http.createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/php') {
    res.writeHead(404).end();
    return;
  }
  let raw = '';
  for await (const chunk of req) raw += chunk;
  res.setHeader('Content-Type', 'application/json');
  try {
    const { body } = JSON.parse(raw);
    res.end(JSON.stringify({ ok: true, value: await wp.php(body) }));
  } catch (e) {
    res.end(JSON.stringify({ ok: false, error: e.message }));
  }
});
door.listen(RIG_PORT, '127.0.0.1', () => console.log(`RIG READY (${mode}): site ${wp.url}, gateway :4010, php door :${RIG_PORT}`));

const stop = async () => {
  door.close();
  await wp.close();
  await gateway.close();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
