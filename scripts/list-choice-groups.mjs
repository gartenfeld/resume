// Usage: node list-choice-groups.mjs <url> [url...]
// Prints each radio/checkbox/yes-no question with its options, so per-job "picks" can be written.
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage();
for (const u of process.argv.slice(2)) {
  await p.goto(u, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2000);
  const groups = await p.evaluate(() => {
    const seen = new Set(), out = [];
    for (const o of document.querySelectorAll('input[type=radio], input[type=checkbox], button[class*=yesno], button[data-option]')) {
      let c = o.parentElement;
      for (let i = 0; c && i < 6; i++, c = c.parentElement) {
        const n = c.querySelectorAll('input[type=radio], input[type=checkbox], button[class*=yesno], button[data-option]').length;
        const q = c.querySelector('label, legend, p, h3, h4');
        if (n >= 2 && q && !q.contains(o)) break;
      }
      if (!c || seen.has(c)) continue; seen.add(c);
      out.push(c.innerText.replace(/\s+/g, ' ').trim().slice(0, 400));
    }
    return out;
  });
  console.log('\n##', u); groups.filter(g => !/^(Strictly necessary|Analytics|Marketing)/.test(g)).forEach(g => console.log(' -', g));
}
await b.close();
