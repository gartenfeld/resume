// Usage: node inspect-forms.mjs jobs.json [fields.json]
// Loads each application form headlessly and lists label / input type / required for every field.
import { chromium } from 'playwright-core';
import fs from 'fs';
const jobs = JSON.parse(fs.readFileSync(process.argv[2] || 'jobs.json')); // [{id, url}]
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
const out = {};
for (const j of jobs) {
  try {
    await page.goto(j.url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(1500);
    out[j.id] = await page.evaluate(() => {
      const els = [...document.querySelectorAll('input,textarea,select,[role=combobox]')].filter(e => e.type !== 'hidden');
      const lab = e => {
        const id = e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`);
        const t = (id && id.innerText) || e.getAttribute('aria-label') || e.closest('label,fieldset,div[class*=field],div[class*=question]')?.innerText || e.name || '';
        return t.replace(/\s+/g, ' ').trim().slice(0, 160);
      };
      const seen = new Set(); const res = [];
      for (const e of els) { const l = lab(e); const k = l + e.type; if (seen.has(k)) continue; seen.add(k);
        res.push({ label: l, type: e.tagName.toLowerCase() + ':' + (e.type || ''), req: e.required || e.getAttribute('aria-required') === 'true' || /\*/.test(l) }); }
      return { title: document.title, fields: res };
    });
  } catch (e) { out[j.id] = { error: String(e).slice(0, 200) }; }
}
fs.writeFileSync(process.argv[3] || 'fields.json', JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries(out)) { console.log('\n##', k, v.title || v.error); for (const f of v.fields || []) console.log(f.req ? ' *' : '  ', f.type, '|', f.label); }
await browser.close();
