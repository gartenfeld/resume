// Usage: node open-for-human.mjs <url> [port]
// Opens <url> in a visible Chrome (own profile: $JOBAPP_DIR/chrome-profile-manual) with a remote-debugging port,
// for account-based ATSs (Workday, SuccessFactors) where the human must sign in first. Other scripts can then
// attach with chromium.connectOverCDP(`http://127.0.0.1:<port>`) and fill the form in the same window.
// Stays running until the window is closed.
import { chromium } from 'playwright-core';
const BASE = process.env.JOBAPP_DIR || new URL('../build', import.meta.url).pathname;
const [url, port = '9333'] = process.argv.slice(2);
if (!url) { console.error('usage: node open-for-human.mjs <url> [port]'); process.exit(2); }
const ctx = await chromium.launchPersistentContext(`${BASE}/chrome-profile-manual`, {
  channel: 'chrome', headless: false, viewport: null, args: ['--start-maximized', `--remote-debugging-port=${port}`],
});
const page = ctx.pages()[0] || await ctx.newPage();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.bringToFront();
console.log(`opened ${url}; CDP on http://127.0.0.1:${port}; waiting for the window to close`);
await new Promise(res => ctx.on('close', res));
console.log('window closed');
