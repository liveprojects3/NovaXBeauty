// The in-browser half of the sandbox end-to-end: a real Chrome/Edge, the real pay page, Stripe's real
// Payment Element and test cards, and the shop's order-received page afterwards (setup: e2e-common.mjs).
// Screenshots land in tests/.cache/shots.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { GATEWAY, SITE, STORE_NAME, checkout, countNotes, eq, info, ok, sleep, step, summary, until, withRealGateway } from './e2e-common.mjs';

const SHOTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '.cache', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

async function launch() {
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch {
      /* try the next one */
    }
  }
  throw new Error('No Chrome or Edge found to drive.');
}
const browser = await launch();
const problems = [];

async function openPayPage(order, viewport = { width: 1280, height: 900 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  await page.goto(order.redirect, { waitUntil: 'domcontentloaded' });
  return page;
}

/** Types a card into Stripe's Payment Element (it lives in an iframe). */
async function enterCard(page, number) {
  const frame = page.frameLocator('iframe[title="Secure payment input frame"]').first();
  const field = frame.getByPlaceholder('1234 1234 1234 1234');
  // With several payment methods on the account, "Card" may be a tab that has to be opened first.
  const tab = frame.getByRole('button', { name: 'Card', exact: true }).or(frame.getByRole('tab', { name: 'Card' }));
  await field.or(tab.first()).first().waitFor({ timeout: 30000 });
  if (!(await field.isVisible())) await tab.first().click();
  await field.fill(number);
  await frame.getByPlaceholder('MM / YY').fill('12 / 34');
  await frame.getByPlaceholder('CVC').fill('123');
  const zip = frame.getByPlaceholder('12345');
  if (await zip.count()) await zip.fill('90001');
}
const submit = (page) => page.getByRole('button', { name: /^Pay \$/ }).click();

/** Presses a button on Stripe's test 3-D Secure screen, which sits a few iframes deep. */
async function answerChallenge(page, id) {
  const button = await until('the 3-D Secure screen', async () => {
    for (const f of page.frames()) {
      const b = f.locator(id);
      if (await b.isVisible().catch(() => false)) return b;
    }
    return null;
  });
  // The button shows before the test bank's page is ready to take the click.
  await sleep(4000);
  await button.click();
}

/** /return shows the confirmation, then sends the customer back to the shop. */
async function finishOnShop(page, order, shot) {
  await page.waitForURL(/\/return\?/, { timeout: 60000 });
  await page.getByText('Payment confirmed').first().waitFor({ timeout: 30000 });
  await page.screenshot({ path: path.join(SHOTS, `${shot}-return.png`), fullPage: true });
  await page.waitForURL(new RegExp(`order-received/${order.id}`), { timeout: 60000 });
  ok(page.url().startsWith(SITE), 'back on the shop');
  await page.getByText('Payment confirmed').first().waitFor({ timeout: 40000 });
  await page.screenshot({ path: path.join(SHOTS, `${shot}-shop.png`), fullPage: true });
  await until('the order to be processing', async () => (await info(order.id)).status === 'processing');
  eq(countNotes((await info(order.id)).notes, 'Payment confirmed by the payment gateway'), 1);
}

console.log('Sandbox end-to-end in a real browser (Stripe TEST mode)\n');

await withRealGateway(async () => {
  console.log('Paying with a card');
  const a = await checkout();
  let page;
  await step('the pay page loads with the real Stripe card form', async () => {
    page = await openPayPage(a);
    await page.locator('iframe[title="Secure payment input frame"]').first().waitFor({ timeout: 30000 });
    const body = await page.locator('body').innerText();
    ok(body.includes('$20.00') && body.includes(STORE_NAME), 'seller and amount shown');
    await sleep(2500);
    await page.screenshot({ path: path.join(SHOTS, '1-pay-page.png'), fullPage: true });
  });
  await step('a Visa test card pays: confirmation page, back to the shop, order processing', async () => {
    await enterCard(page, '4242 4242 4242 4242');
    await submit(page);
    await finishOnShop(page, a, '2-paid');
  });

  console.log('\nA declined card');
  const b = await checkout();
  await step("a declined card shows Stripe's message and another card then works", async () => {
    const p = await openPayPage(b);
    await enterCard(p, '4000 0000 0000 0002');
    await submit(p);
    const alert = p.locator('p[role="alert"]');
    await alert.waitFor({ timeout: 30000 });
    ok(/declin/i.test(await alert.innerText()), await alert.innerText());
    await p.screenshot({ path: path.join(SHOTS, '3-declined.png'), fullPage: true });
    eq((await info(b.id)).status, 'pending');
    await enterCard(p, '4242 4242 4242 4242');
    await submit(p);
    await finishOnShop(p, b, '4-retry');
  });

  console.log('\n3-D Secure');
  const c = await checkout();
  await step('failing the bank check keeps the customer on the pay page and the order pending', async () => {
    page = await openPayPage(c);
    await enterCard(page, '4000 0027 6000 3184');
    await submit(page);
    await answerChallenge(page, '#test-source-fail-3ds');
    await page.locator('p[role="alert"]').waitFor({ timeout: 30000 });
    await page.screenshot({ path: path.join(SHOTS, '5-3ds-failed.png'), fullPage: true });
    eq((await info(c.id)).status, 'pending');
  });
  await step('passing the bank check pays the order', async () => {
    await submit(page);
    await answerChallenge(page, '#test-source-authorize-3ds');
    await finishOnShop(page, c, '6-3ds');
  });

  console.log('\nPhone');
  const d = await checkout();
  await step('the pay page fits a phone screen without sideways scrolling', async () => {
    const p = await openPayPage(d, { width: 390, height: 844 });
    await p.locator('iframe[title="Secure payment input frame"]').first().waitFor({ timeout: 30000 });
    await sleep(2500);
    await p.screenshot({ path: path.join(SHOTS, '7-phone.png'), fullPage: true });
    eq(await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), 0, 'overflow in px');
  });

  await step(`no script errors on the pay page (${GATEWAY})`, async () => {
    eq(problems, []);
  });
});

await browser.close();
summary();
