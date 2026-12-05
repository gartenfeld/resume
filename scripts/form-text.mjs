// Usage: node form-text.mjs <url>  — prints the visible text of the application form (question wording).
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true }); const p = await b.newPage();
await p.goto(process.argv[2], { waitUntil: 'domcontentloaded', timeout: 60000 });
await p.waitForTimeout(4000);
const t = await p.locator('body').innerText();
console.log(t.replace(/\n+/g, ' | '));
await b.close();
