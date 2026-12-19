// Usage: node apply.mjs [--dry] [--headless] [jobId ...]
// Fills application forms in a real Chrome window. In live mode it clicks Submit;
// if a reCAPTCHA challenge appears, the human solves it in the window and the script waits.
import { chromium } from 'playwright-core';
import fs from 'fs';
const BASE = process.env.JOBAPP_DIR || new URL('../build', import.meta.url).pathname; // working dir for PDFs, letters, profiles, screenshots, results

const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const HEADLESS = args.includes('--headless');
const KEEP_OPEN = args.includes('--keep-open');
const only = args.filter(a => !a.startsWith('--'));
const L = id => fs.readFileSync(`${BASE}/letters/${id}`, 'utf8');
const RESUME = new URL('../David_Rosson_Resume.pdf', import.meta.url).pathname;
if (!fs.existsSync(RESUME)) throw new Error(`Resume PDF not found: ${RESUME}`);
const ME = {
  first: 'David', last: 'Rosson', name: 'David Rosson', email: 'david@rosson.au',
  phone: '+49 163 6831885', phoneLocal: '1636831885', country: 'Germany', // phone country
  city: 'Helsinki', linkedin: 'https://linkedin.com/in/gartenfeld',
  github: 'https://github.com/gartenfeld', website: 'https://suomesta.substack.com',
};

// ---------- per-job config ----------
const GH_SMARTLY = (letter) => ({
  platform: 'greenhouse', letter,
  extraText: [[/^Preferred First Name/i, ME.first], [/^LinkedIn/i, ME.linkedin], [/^Github/i, ME.github], [/^Website/i, ME.website], [/I will need visa sponsorship/i, 'No']],
  optional: true,
  checks: [/Interesting technical challenges/i, /Autonomous engineering teams/i, /New learning opportunities/i],
  selects: [
    [/authorized to work in the country/i, /^Yes/i],
    [/consent to Smartly retaining/i, /^Yes/i],
    [/gender do you identify/i, /decline|prefer not|don.t wish/i],
    [/ethnicity/i, /decline|prefer not|don.t wish/i],
    [/Veteran/i, /decline|prefer not|don.t wish/i],
    [/disability/i, /decline|prefer not|don.t wish|do not want/i],
    [/age range/i, /decline|prefer not|don.t wish/i],
  ],
  consentChecks: [/consent to Smartly collecting/i],
});
const GH_WOLT = (selects, extra = {}) => ({
  platform: 'greenhouse', letter: 'wolt.txt',
  extraText: [[/^LinkedIn/i, ME.linkedin], [/^Website/i, ME.github], ...(extra.text || [])], optional: true,
  selects: [[/Privacy Statement/i, /./], ...selects],
  checks: extra.checks || [],
});
const JOBS = {
  'teamit-recrur-test': { url: 'https://app.recrur.com/public/link/teamit-senior-full-stack-developer-with-genai-focus/e6441ba5-c', platform: 'recrur',
    meta: { company: 'Teamit', title: 'AI Architect / Senior AI Engineer (workflow test)', quirks: 'Recrur; test only; do not submit' },
    additional: 'Prepared as a workflow test only. Fine print: This application was prepared automatically by a custom agent pipeline under the applicant’s supervision.', source: 'Other' },
  'keenable': { url: 'https://jobs.ashbyhq.com/keenable/b514dbd8-7cd2-4dbd-a068-5b9b87dfc4b5/application', platform: 'ashby',
    text: [[/^Name/i, ME.name], [/^Email/i, ME.email], [/Github/i, ME.github], [/Additional information/i, fs.readFileSync(`${BASE}/keenable/cover_note.txt`, 'utf8')]] },
  'hoxhunt-gtm-ai': { url: 'https://jobs.ashbyhq.com/hoxhunt/253a366a-f053-4eeb-8988-59b6bad4e694/application', platform: 'ashby',
    text: [[/^Name/i, ME.name], [/Phone number/i, ME.phone], [/^Email/i, ME.email], [/LinkedIn/i, ME.linkedin],
      [/one thing you built with AI/i, L('hoxhunt_ai_built.txt')], [/Share something you have built/i, ME.github]],
    yesNo: [[/Helsinki office weekly/i, 'Yes']], radios: [/Yes, a personal project/i], agree: true },
  'hoxhunt-ml-lead': { url: 'https://jobs.ashbyhq.com/hoxhunt/510750f5-5682-4791-acc6-54f3c4925826/application', platform: 'ashby',
    text: [[/^Name/i, ME.name], [/Phone number/i, ME.phone], [/^Email/i, ME.email], [/LinkedIn/i, ME.linkedin], [/Other relevant links/i, ME.github]],
    agree: true },
  'swarmia': { url: 'https://jobs.ashbyhq.com/swarmia/5e93ea93-5803-42b9-b2b9-9070335f96aa/application', platform: 'ashby',
    text: [[/^Name/i, ME.name], [/^Email/i, ME.email], [/^Phone/i, ME.phone], [/LinkedIn/i, ME.linkedin], [/Why do you want to work at Swarmia/i, L('swarmia_why.txt')]] },
  'wolt-fullstack': { url: 'https://job-boards.greenhouse.io/wolt/jobs/8430184', ...GH_WOLT([[/located in Tallinn or Helsinki/i, /Helsinki|^Yes/i]], { text: [[/years of experience do you have using TypeScript and React/i, '5+ years (React/TypeScript at Ultimate.ai, ResearchGate, Vivy and University of Helsinki projects, 2019 to present)']] }) },
  'wolt-growth': { url: 'https://job-boards.greenhouse.io/wolt/jobs/8441755', ...GH_WOLT([[/based in Finland, or would you need to relocate/i, /based in Finland|^Yes|already/i], [/right to work full-time in Finland/i, /^Yes/i]]) },
  'wolt-marts': { url: 'https://job-boards.greenhouse.io/wolt/jobs/8262212', ...GH_WOLT([[/located in Helsinki/i, /already located/i]]) },
  'wolt-senior': { url: 'https://job-boards.greenhouse.io/wolt/jobs/8160162', ...GH_WOLT([], { checks: [/^Less than 1 year$/i, /NoSQL database, but not Cassandra/i, /^B\) It creates a serialization bottleneck/i] }) },
  'smartly-editor': { url: 'https://job-boards.greenhouse.io/smartlyio/jobs/6228027004', ...GH_SMARTLY('smartly.txt') },
  'smartly-reach': { url: 'https://job-boards.greenhouse.io/smartlyio/jobs/6253960004', ...GH_SMARTLY('smartly.txt') },
  'smartly-aiplatform': { url: 'https://job-boards.greenhouse.io/smartlyio/jobs/6218155004', ...GH_SMARTLY('smartly.txt') },
  'smartly-data': { url: 'https://job-boards.greenhouse.io/smartlyio/jobs/6010952004', ...GH_SMARTLY('smartly.txt') },
  'starship': { url: 'https://starship.teamtailor.com/jobs/8835880-integrations-software-engineer/applications/new', platform: 'teamtailor', letter: 'starship.txt',
    extraText: [[/Do you have a LinkedIn profile/i, ME.linkedin]], checks: [/^Helsinki$/i], consent: [/I agree that I have read/i] },
  'aimbition': { url: 'https://sevendos-aimbition.teamtailor.com/jobs/8758872-senior-ai-native-software-engineer-devops-platform/applications/new', platform: 'teamtailor', letter: 'aimbition.txt',
    picks: [[/Are you located in Finland/i, /^Yes$/], [/valid working permit in Finland/i, /^Yes$/], [/^Locations/i, /^Helsinki$/]], consent: [/I have read the Privacy Policy/i] },
  'sievo': { url: 'https://jobs.ashbyhq.com/Sievo/c1e2ae2f-403d-459b-9ecb-7d7c48230b09/application', platform: 'ashby',
    text: [[/^Full name/i, ME.name], [/Preferred first name/i, ME.first], [/^Email/i, ME.email], [/Phone number/i, ME.phone], [/LinkedIn/i, ME.linkedin],
      [/agentic workflow/i, L('sievo_agentic.txt')], [/portfolio/i, ME.github], [/When would you be able to start/i, 'From January 2027 (flexible)'],
      [/Salary expectation/i, '€6,500 / month (approx. €78k / year)'], ],
    files: [[/^Application letter/i, `${BASE}/letters/sievo.txt`]],
    combos: [[/hear about this position/i, 'Ot', /^Other$/]],
    picks2: [],
    picks: [[/eligible to work in Finland/i, /^Yes$/], [/I confirm I have read the Privacy Policy/i, /^Yes$/]] },
  'iceye': { url: 'https://jobs.ashbyhq.com/iceye/8d27f213-6661-450f-a7be-7d5d461c7a59/application', platform: 'ashby',
    text: [[/^Name/i, ME.name], [/^Email/i, ME.email], [/Contact Number/i, ME.phone], [/LinkedIn/i, ME.linkedin], [/Desired Salary/i, '6500'],
      [/countries where you hold citizenship/i, 'ICEYE_CITIZENSHIP'], [/right to permanent residency/i, 'ICEYE_PR']],
    combos: [[/^Location/i, 'Helsinki', /Helsinki/]],
    picks: [[/willing to relocate/i, /^Yes$/]], agree: true },
  'airapps-fe': { url: 'https://jobs.ashbyhq.com/airapps/94219e90-8787-47c6-9e12-c7bc18084d0c/application', platform: 'ashby',
    text: [[/^Name/i, ME.name], [/^Email/i, ME.email], [/Phone number/i, ME.phone], [/^LinkedIn/i, ME.linkedin], [/Website or portfolio/i, ME.github],
      [/When can you start/i, 'From January 2027 (flexible)'], [/Aditional Information|Additional Information/i, L('airapps.txt')]],
    combos: [[/^Location/i, 'Helsinki', /Helsinki/]],
    picks: [[/willing to work from the required location/i, /^Yes$/]] },
  'kultakiertue': { url: 'https://careers.kultakiertue.fi/jobs/8792557-senior-software-engineer-new-business/applications/new', platform: 'teamtailor', letter: 'kultakiertue.txt',
    consent: [/tietosuojak/i] },
};

// ---------- generic jobs (batch 2): standard fields only; unknown required fields are reported, not guessed ----------
const FINE = '\n\n—\nFine print: this application was prepared and submitted automatically by a custom agent pipeline I built (Claude Code + Keenable web search + Playwright), under my supervision, using only facts from my real background.';
const batchFiles = fs.readdirSync(BASE).filter(f => /^batch\d+\.json$/.test(f)).map(f => `${BASE}/${f}`);
for (const bf of batchFiles) {
  for (const j of JSON.parse(fs.readFileSync(bf))) {
    const letterFile = `${BASE}/letters/${j.id}.txt`;
    let letter = fs.existsSync(letterFile) ? fs.readFileSync(letterFile, 'utf8') : '';
    if (letter && !letter.includes('Fine print:')) { letter += FINE; fs.writeFileSync(letterFile, letter); } // disclosure is mandatory for batch 2+
    const extra = j.extra || {};
    if (JOBS[j.id]) continue;
    const manual = extra.manual; // string: what the user must do by hand before submitting
    const meta = { company: j.company, title: j.title, quirks: j.quirks || '' };
    if (j.platform === 'ashby') JOBS[j.id] = { url: j.apply_url, platform: 'ashby', generic: true,
      text: [[/^(Full name|Name)\b/i, ME.name], [/^First name/i, ME.first], [/^Last name/i, ME.last], [/^Preferred (first )?name/i, ME.first],
        [/^Email/i, ME.email], [/^(Phone|Phone number|Contact number|Mobile)/i, ME.phone], [/^LinkedIn/i, ME.linkedin], [/^GitHub/i, ME.github],
        [/^(Website|Portfolio|Personal website|Link to portfolio|Website or portfolio)/i, ME.github],
        [/^(Cover letter|Additional information|Aditional Information|Anything else|Why do you want|Motivation)/i, letter],
        ...(extra.text || []).map(([r, v]) => [new RegExp(r, 'i'), v])],
      combos: [[/^(Location|Current location|Where are you (currently )?based)/i, 'Helsinki', /Helsinki/], ...(extra.combos || []).map(([r, t, o]) => [new RegExp(r, 'i'), t, new RegExp(o)])],
      picks: (extra.picks || []).map(([r, o]) => [new RegExp(r, 'i'), new RegExp(o)]),
      files: [[/^Cover letter/i, letterFile]], agree: extra.agree ?? true, optionalAll: true, meta,
      answers: (extra.answers || []).map(([r, v]) => [new RegExp(r, 'i'), typeof v === 'string' && v.startsWith('re:') ? new RegExp(v.slice(3), 'i') : Array.isArray(v) ? v.map(x => new RegExp(x, 'i')) : v]) };
    else if (j.platform === 'greenhouse') JOBS[j.id] = { url: j.apply_url, platform: 'greenhouse', generic: true, letter: extra.noCoverLetter ? null : `${j.id}.txt`,
      extraText: [[/^Preferred First Name/i, ME.first], [/^LinkedIn/i, ME.linkedin], [/^(Website|Portfolio)/i, ME.github], [/^GitHub/i, ME.github],
        ...(extra.text || []).map(([r, v]) => [new RegExp(r, 'i'), v])], optional: true,
      selects: (extra.selects || []).map(([r, o]) => [new RegExp(r, 'i'), new RegExp(o, 'i')]),
      checks: (extra.checks || []).map(r => new RegExp(r, 'i')), consentChecks: (extra.consentChecks || []).map(r => new RegExp(r, 'i')), meta,
      answers: (extra.answers || []).map(([r, v]) => [new RegExp(r, 'i'), typeof v === 'string' && v.startsWith('re:') ? new RegExp(v.slice(3), 'i') : Array.isArray(v) ? v.map(x => new RegExp(x, 'i')) : v]) };
    else if (j.platform === 'teamtailor') JOBS[j.id] = { url: j.apply_url, platform: 'teamtailor', generic: true, letterText: letter,
      extraText: (extra.text || []).map(([r, v]) => [new RegExp(r, 'i'), v]),
      picks: (extra.picks || []).map(([r, o]) => [new RegExp(r, 'i'), new RegExp(o)]),
      prePicks: (extra.prePicks || []).map(([r, o]) => [new RegExp(r, 'i'), new RegExp(o)]), // gating questions that enable the rest of the form
      consent: [/(privacy|tietosuoja|personal data|I agree|I have read|keep your (CV|data)|data protection)/i], meta };
    else if (j.platform === 'asteroid') JOBS[j.id] = { url: j.apply_url, platform: 'asteroid', letter: `${j.id}.txt`, meta };
    else if (j.platform === 'talentadore') JOBS[j.id] = { url: j.apply_url, platform: 'talentadore', description: extra.description || '', meta };
    else if (j.platform === 'jobylon') JOBS[j.id] = { url: j.apply_url, platform: 'jobylon', meta };
    else if (j.platform === 'aiven') JOBS[j.id] = { url: j.apply_url, platform: 'aiven', generic: true, letterText: letter,
      hear: extra.hear || 'Other', hearDetail: extra.hearDetail || 'Keenable web search (job aggregator listing)', meta };
    else if (j.platform === 'curriculo') JOBS[j.id] = { url: j.apply_url, platform: 'curriculo', generic: true, letterText: letter,
      project: extra.project || ME.github, meta };
    else if (j.platform === 'workable') JOBS[j.id] = { url: j.apply_url, platform: 'workable', generic: true, letterText: letter,
      address: extra.address || 'Helsinki', extraText: (extra.text || []).map(([r, v]) => [new RegExp(r, 'i'), v]),
      picks: (extra.picks || []).map(([r, o]) => [new RegExp(r, 'i'), new RegExp(o, 'i')]), meta };
    if (manual && JOBS[j.id]) JOBS[j.id].manual = manual;
    if (extra.locationFallback && JOBS[j.id]) JOBS[j.id].locationFallback = extra.locationFallback;
  }
}

// Extra batch-2 jobs added by hand (one Lever, one Greenhouse)
JOBS['b2-upright'] = { url: 'https://jobs.lever.co/uprightproject/49a0f0c2-b90d-41de-875e-7ac072715ef6/apply', platform: 'lever',
  letterFile: 'b2-upright.txt', cards: [[/GITHUB LINK|Github/i, ME.github]],
  meta: { company: 'The Upright Project', title: 'Member of Technical Staff (Software)', quirks: 'Lever; cover letter as file and text in Additional information; GitHub card field' } };
JOBS['b2-oura'] = { url: 'https://job-boards.greenhouse.io/oura/jobs/4473726009', platform: 'greenhouse', letter: 'b2-oura.txt',
  extraText: [[/^Preferred First Name/i, ME.first], [/^LinkedIn/i, ME.linkedin], [/^Website/i, ME.github]], optional: true,
  meta: { company: 'Oura', title: 'Tech Lead Manager – HealthOS Platform', quirks: 'Greenhouse; short form (no custom questions)' } };

// ---------- helpers ----------
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
async function byLabel(page, re) {
  const loc = page.getByLabel(re);
  const n = await loc.count();
  for (let i = 0; i < n; i++) { const el = loc.nth(i); if (await el.isVisible().catch(() => false)) return el; }
  return n ? loc.first() : null;
}
// Find the first input that FOLLOWS a short label-like element whose text matches `re`,
// staying within the nearest container that holds an input. `sel` picks the input kind.
async function afterLabel(page, re, sel, attr) {
  const ok = await page.evaluate(([src, flags, sel, attr]) => {
    const re = new RegExp(src, flags);
    document.querySelectorAll(`[${attr}]`).forEach(e => e.removeAttribute(attr));
    const ls = [...document.querySelectorAll('label, legend, p, span, div, h3, h4')]
      .filter(e => { const t = e.textContent.trim(); return t.length < 400 && re.test(t) && ![...e.children].some(ch => re.test(ch.textContent.trim())); });
    for (const l of ls) for (let c = l.parentElement, i = 0; c && i < 5; c = c.parentElement, i++) {
      const f = [...c.querySelectorAll(sel)].find(x => l.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (f) { f.setAttribute(attr, '1'); return true; }
    }
    return false;
  }, [re.source, re.flags, sel, attr]);
  return ok ? page.locator(`[${attr}="1"]`).first() : null;
}
const TEXTSEL = 'input[type=text], input:not([type]), input[type=number], input[type=tel], input[type=url], input[type=email], textarea';
const byNearText = (page, re) => afterLabel(page, re, TEXTSEL, 'data-near');
async function fill(page, re, value, issues, optional = false) {
  const el = (await byLabel(page, re)) || (await byNearText(page, re));
  if (!el) { if (!optional) issues.push(`no field ${re}`); return; }
  await el.fill(value);
}
async function check(page, re, issues) {
  const el = page.getByLabel(re).first();
  if (!(await el.count())) { issues.push(`no checkbox ${re}`); return; }
  await el.check({ force: true }).catch(async () => { await el.click({ force: true }); });
}
// Greenhouse react-select: open the combobox labelled `re`, pick the option matching `opt`
async function ghSelect(page, re, opt, issues) {
  const el = await byLabel(page, re);
  if (!el) { issues.push(`no select ${re}`); return; }
  await el.click();
  await page.waitForTimeout(300);
  const options = page.locator('.select__option');
  const texts = await options.allInnerTexts();
  const idx = texts.findIndex(t => opt.test(t.trim()));
  if (idx < 0) { issues.push(`no option ${opt} for ${re} (have: ${texts.join(' / ').slice(0, 200)})`); await page.keyboard.press('Escape'); return; }
  await options.nth(idx).click();
}
async function ghTypeSelect(page, re, typed, opt, issues) {
  const el = await byLabel(page, re);
  if (!el) { issues.push(`no select ${re}`); return; }
  await el.click(); await el.fill(typed);
  const options = page.locator('.select__option');
  let idx = -1; // options (esp. geocoded locations) can take several seconds to load
  for (let t = 0; t < 12 && idx < 0; t++) { await page.waitForTimeout(500); idx = (await options.allInnerTexts()).findIndex(x => opt.test(x.trim())); }
  if (idx < 0) { issues.push(`no option ${opt} for ${re}`); return; }
  await options.nth(idx).click();
}

// Pick the option matching `optRe` among the options that FOLLOW the question label matching `re`.
async function pickInGroup(page, re, optRe, issues) {
  const ok = await page.evaluate(([src, flags, osrc, oflags]) => {
    const re = new RegExp(src, flags), ore = new RegExp(osrc, oflags);
    document.querySelectorAll('[data-pick]').forEach(e => e.removeAttribute('data-pick'));
    const ls = [...document.querySelectorAll('label, legend, p, span, div, h3, h4')]
      .filter(e => { const t = e.textContent.trim(); return t.length < 400 && re.test(t) && ![...e.children].some(ch => re.test(ch.textContent.trim())); });
    const txt = o => (o.tagName === 'BUTTON' ? o.textContent : (o.labels?.[0]?.textContent || o.closest('label')?.textContent || o.value || '')).trim();
    for (const l of ls) for (let c = l.parentElement, i = 0; c && i < 5; c = c.parentElement, i++) {
      const opts = [...c.querySelectorAll('input[type=radio], input[type=checkbox], button')].filter(o => l.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (!opts.length) continue;
      const o = opts.find(o => ore.test(txt(o)));
      if (o) { o.setAttribute('data-pick', '1'); return true; }
      break;
    }
    return false;
  }, [re.source, re.flags, optRe.source, optRe.flags]);
  if (!ok) { issues.push(`no option ${optRe} in group ${re}`); return; }
  const el = page.locator('[data-pick="1"]').first();
  const tag = await el.evaluate(e => e.tagName);
  if (tag === 'BUTTON') await el.click(); else await el.check({ force: true }).catch(() => el.click({ force: true }));
  const set = await el.evaluate(e => e.tagName === 'BUTTON' ? e.getAttribute('aria-pressed') === 'true' || /selected|active|checked/i.test(e.className) : e.checked);
  if (!set) issues.push(`option ${optRe} for ${re} did not register`);
}

async function fillGreenhouse(page, job, issues) {
  await page.waitForSelector('#first_name', { timeout: 20000 });
  await page.fill('#first_name', ME.first);
  await page.fill('#last_name', ME.last);
  await page.fill('#email', ME.email);
  // Country (react-select) and phone country picker
  // "Country" here is the phone dial-code picker (options like "Germany +49")
  await ghTypeSelect(page, /^Country/i, 'Germany', /^Germany \+49/i, issues);
  await page.fill('#phone', ME.phoneLocal).catch(() => issues.push('phone fill failed'));
  if (await page.locator('#candidate-location').count()) await ghTypeSelect(page, /^Location \(City\)/i, 'Helsinki', /Helsinki/i, issues);
  await page.locator('input[type=file]#resume, input[type=file]').first().setInputFiles(RESUME);
  if (job.letter) {
    const cl = page.locator('input[type=file]#cover_letter');
    if (await cl.count()) await cl.setInputFiles(`${BASE}/letters/${job.letter}`);
    else if (!job.generic) issues.push('no cover letter input'); // some (embed) forms have no cover-letter field
  }
  for (const [re, v] of job.extraText || []) await fill(page, re, v, issues, /LinkedIn|Website|Github|Preferred/i.test(re.source));
  for (const re of job.checks || []) await check(page, re, issues);
  for (const [re, opt] of job.selects || []) {
    if (/consent to Smartly retaining/i.test(re.source) && !(await byLabel(page, re))) continue; // not on every Smartly form
    await ghSelect(page, re, opt, issues);
  }
  for (const re of job.consentChecks || []) await check(page, re, issues);
  await ghSchemaPass(page, job, issues);
}
// ---------- Greenhouse schema pass ----------
// The public board API lists every question with its input name (question_<id>) and options.
// Answer still-empty required questions from per-job `answers` + ASHBY_DEFAULTS, then report anything left.
async function ghSchemaPass(page, job, issues) {
  // job-boards[.eu].greenhouse.io/<board>/jobs/<id>  or  .../embed/job_app?for=<board>&token=<id>
  const eu = ''; // the boards-api host serves EU boards too (boards-api.eu... doesn't resolve)
  const m = job.url.match(/greenhouse\.io\/([^/?]+)\/jobs\/(\d+)/) || job.url.match(/[?&]for=([^&]+)&token=(\d+)/);
  if (!m) return;
  const d = await fetch(`https://boards-api${eu}.greenhouse.io/v1/boards/${m[1]}/jobs/${m[2]}?questions=true`).then(r => r.json()).catch(() => null);
  if (!d) { issues.push('gh schema fetch failed'); return; }
  const qs = [...(d.questions || []), ...((d.location_questions) || [])];
  for (const q of qs) {
    if (!q.required) continue;
    for (const f of q.fields) {
      if (/^(first_name|last_name|email|phone|resume|resume_text|cover_letter|cover_letter_text)$/.test(f.name)) continue;
      const el = page.locator(`[id="${f.name}"], [name="${f.name}"]`).first();
      if (!(await el.count())) continue;
      const filled = await el.evaluate(e => {
        if (e.type === 'file') return e.files.length > 0;
        if (e.getAttribute('role') === 'combobox') return !!e.closest('[class*=select__control]')?.querySelector('[class*=single-value], [class*=multi-value]');
        if (e.type === 'checkbox') return !!document.querySelector(`input[name="${e.name}"]:checked`);
        return !!e.value.trim();
      }).catch(() => false);
      if (filled) continue;
      const label = q.label.replace(/\s+/g, ' ').trim();
      const ans = [...(job.answers || []), ...ASHBY_DEFAULTS].find(([re]) => re.test(label))?.[1];
      if (ans === undefined) { issues.push('UNANSWERED: ' + label.slice(0, 100)); continue; }
      try {
        if (/select/.test(f.type)) {
          const opts = (f.values || []).map(v => v.label);
          for (const a of Array.isArray(ans) ? ans : [ans]) {
            const re = a === true ? /^Yes/i : a === false ? /^No/i : a instanceof RegExp ? a : new RegExp('^' + String(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
            const want = opts.find(o => re.test(o.trim()));
            if (!want) { issues.push(`no option ${re} for ${label.slice(0, 60)}`); continue; }
            const boxes = page.locator(`input[type=checkbox][name*="${f.name}"], input[type=checkbox][id*="${f.name}"]`);
            if (/multi/.test(f.type) && (await boxes.count())) await page.locator(`label`).filter({ hasText: new RegExp('^\\s*' + want.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') }).first().click();
            else { await el.click(); await page.waitForTimeout(400); await page.locator('.select__option').filter({ hasText: want.trim() }).first().click({ timeout: 5000 }); }
          }
        } else if (f.type === 'input_file') { issues.push('UNANSWERED file: ' + label.slice(0, 60)); }
        else {
          const v = typeof ans === 'boolean' ? (ans ? 'Yes' : 'No') : ans?.loc ? 'Helsinki, Finland' : typeof ans === 'object' && !(ans instanceof RegExp) ? (ans.text ?? ans.date) : String(ans);
          await el.fill(v);
        }
      } catch (e) { issues.push(`fill failed: ${label.slice(0, 60)} (${e.message.split('\n')[0].slice(0, 80)})`); }
    }
  }
}
async function fillAshby(page, job, issues) {
  await page.waitForSelector('form input:not([type=hidden]), input[type=email]', { timeout: 30000 });
  for (const [re, v] of job.text || []) {
    const el = (await byNearText(page, re)) || (await byLabel(page, re));
    if (!el) { if (!job.optionalAll) issues.push(`no field ${re}`); continue; }
    await el.fill(v);
  }
  // Resume: the file input after the "Resume"/"Upload resume" label (NOT the autofill dropzone at the top)
  const res = await afterLabel(page, /^(Resume|Upload resume|CV)/i, 'input[type=file]', 'data-res');
  if (res) await res.setInputFiles(RESUME); else issues.push('no resume input');
  for (const [re, path] of job.files || []) {
    const f = await afterLabel(page, re, 'input[type=file]', 'data-file');
    if (f) await f.setInputFiles(path); else if (!job.optionalAll) issues.push(`file ${re}`);
  }
  for (const [re, typed, opt] of job.combos || []) {
    const el = await byNearText(page, re);
    if (!el) { if (!job.optionalAll) issues.push(`no combo ${re}`); continue; }
    await el.click(); await el.fill(typed); await page.waitForTimeout(2500);
    const o = page.locator('[role=option], [class*=option]').filter({ hasText: opt }).last();
    if (await o.count()) await o.click();
    else if (job.optionalAll) await el.fill(typed === 'Helsinki' ? 'Helsinki, Finland' : typed); // plain text location field
    else issues.push(`no combo option ${opt} for ${re}`);
  }
  for (const [re, ans] of job.yesNo || []) {
    const q = page.locator('[class*=fieldEntry], fieldset, div').filter({ hasText: re }).last();
    await q.getByRole('button', { name: ans, exact: true }).first().click().catch(() => issues.push(`yesno ${re}`));
  }
  for (const re of job.radios || []) await page.getByLabel(re).first().check({ force: true }).catch(() => issues.push(`radio ${re}`));
  for (const [re, opt] of job.picks || []) await pickInGroup(page, re, opt, issues);
  if (job.agree) { const a = page.getByLabel(/I agree/i).first(); if (await a.count()) await a.check({ force: true }).catch(() => issues.push('agree')); else if (!job.optionalAll) issues.push('agree'); }
  await ashbySchemaPass(page, job, issues);
}
// ---------- Ashby schema pass ----------
// Ashby exposes the full form schema (field path, type, title, required, options) via its public GraphQL API.
// Every field container in the DOM carries data-field-path = schema path, so we can target fields exactly.
// After the label-based fill, this pass answers any still-empty required field by type, then verifies all of them.
const ASHBY_DEFAULTS = [ // [title regex, answer]; answers come from logs/particulars.md, never invented
  [/^(Are you|Do you) (currently )?(live|living|located|based|resid)/i, true], // yes/no residence questions (Finland)
  [/work permit|working permit|EU work/i, true],
  [/^(Full name|Name|First and Last name)/i, ME.name], [/^(Legal )?First name/i, ME.first], [/^(Legal )?Last name/i, ME.last],
  [/^Email/i, ME.email], [/^Phone|Mobile/i, ME.phone], [/LinkedIn/i, ME.linkedin], [/GitHub Username/i, 'gartenfeld'], [/GitHub/i, ME.github],
  [/^(Website|Portfolio)/i, ME.github],
  [/location|located|country of residence|where are you based|city/i, { loc: 'Helsinki' }],
  [/visa sponsorship|require sponsorship|need.*visa/i, false], [/legally authori[sz]ed|eligib|right to work|authori[sz]ed to work/i, true],
  [/employed by .* previously|worked (at|for) .* before/i, false], [/full-time education/i, false],
  [/Central European Time|CET/i, true], [/relocat|mobility/i, true], [/live coding interview without AI/i, true],
  [/notice period/i, /^Up to 4 weeks/], [/record/i, /^Yes,?\s+I consent/i], [/English proficiency/i, /C2|Proficient|Native/i],
  [/years of (relevant )?experience/i, /More than 10|10\+/i], [/privacy|consent to the processing/i, /./],
  [/salary.*(month|monthly)|monthly.*(wage|salary)/i, '6500'], [/salary.*(year|annual)|yearly salary/i, '78000'], [/salary/i, '€78,000 per year (gross)'],
  [/start|availab/i, { date: '2027-01-01', text: 'From January 2027' }],
];
async function ashbySchemaPass(page, job, issues) {
  const m = job.url.match(/ashbyhq\.com\/([^/]+)\/([0-9a-f-]{36})/i);
  if (!m) return;
  const schema = await page.evaluate(async ([org, id]) => {
    const q = 'query ApiJobPosting($o: String!, $j: String!) { jobPosting(organizationHostedJobsPageName: $o, jobPostingId: $j) { applicationForm { sections { fieldEntries { ... on FormFieldEntry { isRequired field } } } } } }';
    const r = await fetch('/api/non-user-graphql?op=ApiJobPosting', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ operationName: 'ApiJobPosting', variables: { o: org, j: id }, query: q }) });
    const d = await r.json();
    return d.data.jobPosting.applicationForm.sections.flatMap(s => s.fieldEntries).filter(e => e.field).map(e => ({ req: e.isRequired, path: e.field.path, type: e.field.type, title: (e.field.title || '').trim(), opts: (e.field.selectableValues || []).map(v => v.label) }));
  }, [m[1], m[2]]).catch(e => { issues.push('schema fetch failed ' + e.message.slice(0, 80)); return []; });
  const isFilled = (path, type) => page.evaluate(([path, type]) => {
    const c = document.querySelector(`[data-field-path="${CSS.escape(path)}"]`);
    if (!c) return null;
    if (type === 'File') return !!c.querySelector('input[type=file]')?.files.length || /\.(pdf|txt|docx?)\b/i.test(c.textContent);
    if (c.querySelector('input[type=checkbox]:checked, input[type=radio]:checked, button[aria-pressed=true], [class*=_active_]')) return true;
    const ins = [...c.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]), textarea')];
    if (type === 'Location') return ins.some(i => /,|Finland/.test(i.value));
    return ins.some(i => i.value.trim());
  }, [path, type]);
  for (const f of schema) {
    if (!f.req || f.type === 'File') continue;
    if (await isFilled(f.path, f.type)) continue;
    const ans = [...(job.answers || []), ...ASHBY_DEFAULTS].find(([re]) => re.test(f.title))?.[1];
    if (ans === undefined) { issues.push('UNANSWERED: ' + f.title.slice(0, 100)); continue; }
    const c = page.locator(`[data-field-path="${f.path}"]`);
    try {
      if (f.type === 'Location' || ans?.loc) {
        // Typeahead needs real key events; some forms only list countries, so fall back to "Finland" (user's manual fix)
        const inp = c.locator('input').first(); let picked = false;
        for (const q of [ans.loc || String(ans), 'Finland']) {
          await inp.click(); await inp.fill(''); await inp.pressSequentially(q, { delay: 50 });
          const o = page.locator('[role=option]').filter({ hasText: /Finland/ }).first();
          if (await o.waitFor({ timeout: 5000 }).then(() => true).catch(() => false)) { await o.click(); picked = true; break; }
        }
        if (!picked) { await inp.fill(''); issues.push('no Location suggestion for ' + f.title.slice(0, 60)); }
      } else if (f.type === 'Boolean') {
        await c.getByRole('button', { name: ans ? 'Yes' : 'No', exact: true }).click();
      } else if (f.type === 'ValueSelect' || f.type === 'MultiValueSelect') {
        const res = Array.isArray(ans) ? ans : [ans];
        for (const r of res) {
          const want = f.opts.find(o => (r instanceof RegExp ? r : new RegExp('^' + String(r).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).test(o.trim()));
          if (!want) { issues.push(`no option ${r} for ${f.title.slice(0, 60)}`); continue; }
          const lab = c.locator('label').filter({ hasText: want.trim() }).first();
          if (await lab.count()) { await lab.click(); continue; }
          const combo = c.locator('input[role=combobox], input[placeholder*="Start typing"], input[type=text]').first();
          if (await combo.count()) { await combo.click(); await combo.pressSequentially(want.trim().slice(0, 12), { delay: 30 }); await page.locator('[role=option]').filter({ hasText: want.trim().slice(0, 30) }).first().click({ timeout: 5000 }); continue; }
          await c.getByRole('button', { name: want.trim() }).first().click();
        }
      } else if (f.type === 'Date') {
        await c.locator('input').first().fill(ans?.date ? '01/01/2027' : String(ans)); await page.keyboard.press('Escape');
      } else {
        const v = typeof ans === 'object' && !(ans instanceof RegExp) ? (ans.text ?? ans.date) : String(ans);
        await c.locator('input, textarea').first().fill(v);
      }
    } catch (e) { issues.push(`fill failed: ${f.title.slice(0, 60)} (${e.message.split('\n')[0].slice(0, 80)})`); }
  }
  await page.waitForTimeout(800);
  for (const f of schema) if (f.req && f.type !== 'File' && (await isFilled(f.path, f.type)) === false) issues.push('UNFILLED REQUIRED: ' + f.title.slice(0, 100));
}
async function fillTeamtailor(page, job, issues) {
  // dismiss cookie banner if present
  await page.getByRole('button', { name: /accept|hyväksy|reject|only necessary|decline/i }).first().click({ timeout: 3000 }).catch(() => {});
  // Some forms (Sofigate) keep every field disabled until a gating question (e.g. "valid work permit in Finland?") is answered
  for (const [re, opt] of job.prePicks || []) { await pickInGroup(page, re, opt, issues); await page.waitForTimeout(800); }
  await fill(page, /^First name/i, ME.first, issues);
  await fill(page, /^Last name/i, ME.last, issues);
  await fill(page, /^Email/i, ME.email, issues);
  await fill(page, /^Phone/i, ME.phone, issues);
  await page.locator('input[type=file]').first().setInputFiles(RESUME);
  if (job.letter) await fill(page, /Cover letter/i, L(job.letter), issues);
  if (job.letterText) await fill(page, /Cover letter/i, job.letterText, issues, true);
  for (const [re, v] of job.extraText || []) await fill(page, re, v, issues);
  for (const re of job.checks || []) await check(page, re, issues);
  // Teamtailor "Locations" group (candidate[location_ids][], radios or checkboxes): often required but not
  // flagged as required in the DOM. Prefer Helsinki/Espoo, else the job's `locationFallback` (e.g. Stockholm).
  const locs = page.locator('input[name="candidate[location_ids][]"], input[name="candidate[location_ids]"]');
  if (await locs.count()) {
    const labels = await locs.evaluateAll(els => els.map(e => e.labels?.[0]?.textContent.trim() || ''));
    let i = labels.findIndex(l => /Helsinki/i.test(l));
    if (i < 0) i = labels.findIndex(l => /Espoo|Finland|Remote/i.test(l));
    if (i < 0 && job.locationFallback) i = labels.findIndex(l => new RegExp(job.locationFallback, 'i').test(l));
    if (i >= 0) await locs.nth(i).check({ force: true }).catch(() => locs.nth(i).click({ force: true }));
    else issues.push('EMPTY REQUIRED: Teamtailor location (no Helsinki option): ' + labels.join(' / '));
  }
  for (const [re, opt] of job.picks || []) {
    const sel = await afterLabel(page, re, 'select', 'data-sel');
    if (sel) { // dropdown variant of a choice question
      const opts = await sel.locator('option').allInnerTexts();
      const want = opts.find(o => opt.test(o.trim()));
      if (want) { await sel.selectOption({ label: want }); continue; }
    }
    await pickInGroup(page, re, opt, issues);
  }
  for (const re of job.consent || []) {
    if (job.generic) { const boxes = page.getByLabel(re); const n = await boxes.count(); for (let i = 0; i < n; i++) { const lab = await boxes.nth(i).evaluate(e => (e.labels?.[0]?.textContent || '')); if (/Required|\*/.test(lab) || /privacy|tietosuoja|personal data/i.test(lab) && !/future|contact me/i.test(lab)) await boxes.nth(i).check({ force: true }).catch(() => {}); } }
    else await check(page, re, issues);
  }
}

async function fillAsteroid(page, job, issues) {
  await page.getByRole('button', { name: /decline/i }).click({ timeout: 2000 }).catch(() => {});
  await page.getByRole('link', { name: /apply to this position/i }).first().click().catch(async () => {
    await page.getByRole('button', { name: /apply to this position/i }).first().click();
  });
  await page.locator('#firstName').fill(ME.first);
  await page.locator('#lastName').fill(ME.last);
  await page.locator('#email').fill(ME.email);
  await page.locator('#phone').fill(ME.phone);
  await page.locator('#links').fill(`GitHub: ${ME.github}\nLinkedIn: ${ME.linkedin}`);
  await page.locator('#aboutYourself').fill(L(job.letter));
  await page.locator('#cv-upload').setInputFiles(RESUME);
  await page.locator('#privacy-policy').check({ force: true });
}

async function fillTalentAdore(page, job, issues) {
  await page.locator('#first_name').fill(ME.first);
  await page.locator('#last_name').fill(ME.last);
  await page.locator('#email').fill(ME.email);
  await page.locator('#telephone').fill(ME.phone);
  await page.locator('#city').fill('Helsinki');
  await page.locator('#education_level').selectOption({ label: "Master's degree [university]" });
  await page.locator('#string_viimeisin-tyotehtavasi_4f53cda18c2baa0c0354bb5f').fill('Doctoral Researcher, Computer Science — University of Helsinki');
  await page.locator('#description').fill(job.description);
  await page.locator('#linkedin').fill(ME.linkedin);
  await page.locator('#applicant_attachment1').setInputFiles(RESUME);
  await page.locator('input[name="agree_saving_data"]').check({ force: true });
  const consent = page.locator('input[name="consent_to_talent_community"]');
  if (await consent.count()) {
    const labels = await consent.evaluateAll(es => es.map(e => e.labels?.[0]?.textContent || ''));
    const no = labels.findIndex(x => /^No$/i.test(x.trim()));
    if (no >= 0) await consent.nth(no).check({ force: true });
  }
}

async function fillJobylon(page, job, issues) {
  await page.getByRole('button', { name: /necessary only/i }).click({ timeout: 1500 }).catch(() => {});
  await page.locator('#id_first_name').fill(ME.first);
  await page.locator('#id_last_name').fill(ME.last);
  await page.locator('#id_email').fill(ME.email);
  await page.locator('#id_phone_number').fill(ME.phone);
  await page.locator('#id_ln_url').fill(ME.linkedin);
  await page.locator('#id_cv_fileinput').setInputFiles(RESUME);
  const answers = [
    ['#id_job_question_1737998_0_0', true], // EU work authorization
    ['#id_job_question_1737999_1', 'Helsinki, Finland'],
    ['#id_job_question_1738014_1', 'Helsinki, Finland'],
    ['#id_job_question_1738002_2_0', true], // weekly Helsinki office attendance
    ['#id_job_question_1738003_3', 'I live in Helsinki and can attend the Kalasatama office approximately once a week.'],
    ['#id_job_question_1738000_3', ME.github],
    ['#id_job_question_1738012_4', 'I have over ten years of software engineering experience across frontend platforms, full-stack applications, design systems, automation interfaces, APIs, and cloud-deployed services. My work at the University of Helsinki, Vivy, ResearchGate, Ultimate.ai, and Cloudera has involved building usable products, improving engineering foundations, and collaborating closely with product, design, and technical teams. I bring a product-oriented approach, strong TypeScript/JavaScript and React experience, and a focus on maintainable systems and customer outcomes.'],
    ['#id_job_question_1738013_5', 'I am interested in building and improving a high-impact omnichannel eCommerce platform used across Finland and the Nordic region. The combination of React and TypeScript product work, backend services, user experience, and practical AI-assisted development fits my experience and interests.\n\nFine print: This application was prepared and submitted automatically by a custom agent pipeline I built, under my supervision, using only facts from my real background.'],
    ['#id_job_question_1738020_6', 'I focus on clear interfaces and contracts, modularity, observability, security, performance, and testability. In a large system, changes should be understandable and safe to evolve; code review, documentation, and shared ownership help the team maintain that quality over time.'],
    ['#id_job_question_1738001_7', 'I value understanding the customer problem, communicating trade-offs early, sharing context, reviewing each other’s work, and following features through deployment and operation. Helping colleagues, keeping quality visible, and improving team processes are also important parts of engineering.'],
    ['#id_job_question_1738021_8', '6500'],
    ['#id_job_question_1738007_9', 'Up to 4 weeks; available from January 2027, flexible.'],
    ['#id_company_question_338697_15_0', true], // not currently in K Group
    ['#id_company_question_338699_21_1', true], // no consent for other vacancies
    ['#id_terms', true]
  ];
  for (const [selector, value] of answers) {
    const el = page.locator(selector);
    if (value === true) {
      if (await el.count()) await el.check({ force: true });
      else issues.push(`missing required Jobylon control ${selector}`);
    } else await el.fill(value);
  }
}

// Aiven's own careers app (careers.aiven.io/openings/<id>#apply; replaced their Greenhouse board in Dec 2026).
// Fields have ids `q-<slug>`; file inputs take PDF/DOCX only, so the cover letter is rendered to PDF first.
async function fillAiven(page, job, issues) {
  await page.getByRole('button', { name: /^(Allow necessary|Accept All Cookies)$/i }).first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForSelector('input[type=file]#q-resume', { state: 'attached', timeout: 30000 });
  await fill(page, /^First name/i, ME.first, issues);
  await fill(page, /^Last name/i, ME.last, issues);
  await fill(page, /^Email/i, ME.email, issues);
  await fill(page, /^Phone Number/i, ME.phone, issues, true);
  await fill(page, /^LinkedIn Profile/i, ME.linkedin, issues);
  await fill(page, /^Location/i, 'Helsinki, Finland', issues);
  const sel = await afterLabel(page, /^How did you hear about this job\?/i, 'select', 'data-sel');
  if (sel) await sel.selectOption({ label: job.hear }); else issues.push('no "how did you hear" select');
  await fill(page, /^If you answered Aiven Employee/i, job.hearDetail, issues, true);
  // Yes/No pills: radios with ids q-<slug>-yes / q-<slug>-no (label text is "Yes"/"No", shown uppercase via CSS)
  for (const [slug, ans] of [['q-are_you_authorized_to_work', 'yes'], ['q-would_you_need_support', 'no']]) {
    const r = page.locator(`input[type=radio][id^="${slug}"][id$="-${ans}"]`).first();
    if (!(await r.count())) { issues.push(`no radio ${slug}-${ans}`); continue; }
    await r.check({ force: true }).catch(() => r.evaluate(e => e.closest('label').click()));
    if (!(await r.isChecked())) issues.push(`radio ${slug}-${ans} did not register`);
  }
  await page.locator('input[type=file]#q-resume').setInputFiles(RESUME);
  if (job.letterText) {
    const pdf = `${BASE}/letters/${job.id}.pdf`;
    const lp = await page.context().newPage();
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    await lp.setContent(`<pre style="font:11pt/1.45 Arial,sans-serif;white-space:pre-wrap;margin:0">${esc(job.letterText)}</pre>`);
    await lp.pdf({ path: pdf, format: 'A4', margin: { top: '2cm', bottom: '2cm', left: '2.2cm', right: '2.2cm' } }).catch(e => issues.push('letter pdf: ' + String(e).slice(0, 80)));
    await lp.close();
    if (fs.existsSync(pdf)) await page.locator('input[type=file][id^="q-cover_letter"]').setInputFiles(pdf);
  }
  const consent = page.locator('label').filter({ hasText: /I have read and acknowledge how Aiven will process my personal data/i }).locator('input[type=checkbox]').first();
  if (await consent.count()) { await consent.check({ force: true }).catch(() => consent.evaluate(e => e.click())); if (!(await consent.isChecked())) issues.push('consent checkbox did not register'); }
  else issues.push('no consent checkbox');
}

// Curriculo (jobs.curriculo.me/<org>/job/<uuid>): one form on the job page. Fixed ids name/email/phone/cover_letter,
// resume file #resume-input; the company's own required question is a textarea with id custom_<x>.
async function fillCurriculo(page, job, issues) {
  await page.getByRole('button', { name: /^(Application|Apply for this Job)$/i }).first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForSelector('#name', { timeout: 30000 });
  // The resume input is also an "Autofill from resume" box: upload first, wait for autofill to finish, then overwrite.
  await page.locator('#resume-input').setInputFiles(RESUME);
  // Submit stays disabled while the upload/autofill runs
  await page.waitForFunction(() => { const b = [...document.querySelectorAll('button')].find(x => /^Submit application$/i.test(x.innerText.trim())); return b && !b.disabled; }, null, { timeout: 60000 })
    .catch(() => issues.push('resume upload/autofill did not finish'));
  await page.waitForTimeout(1500);
  await page.locator('#name').fill(ME.name);
  await page.locator('#email').fill(ME.email);
  await page.locator('#phone').fill(ME.phone).catch(() => {});
  if (await page.getByRole('button', { name: /^Submit application$/i }).isDisabled()) issues.push('submit button still disabled');
  if (job.letterText) await page.locator('#cover_letter').fill(job.letterText);
  const custom = page.locator('textarea[id^="custom_"]');
  const n = await custom.count();
  if (n === 1) await custom.fill(job.project); else issues.push(`expected 1 custom question, found ${n}`);
}

// Workable (apply.workable.com/<co>/j/<id>/apply/): fixed ids firstname/lastname/email/input_phone/address/cover_letter,
// resume = input[type=file][data-ui=resume]. Company questions are QA_<n> inputs labelled by #QA_<n>_label; Yes/No and
// single-choice questions are radio groups (labels "YES"/"NO" or the option text). Address is a geocoding autocomplete
// that Workable pre-fills from IP geolocation, so it is cleared and re-picked.
async function fillWorkable(page, job, issues) {
  await page.locator('[data-ui=cookie-consent-decline]').click({ timeout: 4000 }).catch(() => {});
  await page.waitForSelector('#firstname', { timeout: 30000 });
  await page.locator('#firstname').fill(ME.first);
  await page.locator('#lastname').fill(ME.last);
  await page.locator('#email').fill(ME.email);
  const phone = page.locator('#input_phone'); // intl-tel input: typing the + prefix switches the dial-code picker
  await phone.click(); await phone.fill(''); await phone.pressSequentially(ME.phone, { delay: 40 });
  const dial = (await page.locator('#input_phone').evaluate(e => { let c = e; for (let i = 0; i < 4 && c; i++) { c = c.parentElement; const b = c?.querySelector('button'); if (b) return b.innerText; } return ''; })).trim();
  if (!ME.phone.startsWith(dial)) issues.push(`phone dial code shows ${dial}, expected ${ME.phone.split(' ')[0]}`);
  // Address: a geocoding autocomplete in some sessions, plain text in others; the hint asks for city, region and country.
  const addr = page.locator('#address');
  await addr.click(); await addr.fill(''); await addr.pressSequentially(job.address, { delay: 50 });
  await page.waitForTimeout(1500);
  const sugg = page.locator('[data-ui=address] ~ * [role=option]:visible, [role=listbox]:visible [role=option]').filter({ hasText: /Helsinki/i }).first();
  if (await sugg.count()) await sugg.click().catch(() => {});
  if (!/Helsinki/i.test(await addr.inputValue())) issues.push('address value is ' + (await addr.inputValue()));
  await page.locator('input[type=file][data-ui=resume]').setInputFiles(RESUME);
  await page.waitForTimeout(2500); // upload; Workable may also offer to autofill, which we don't use
  if (job.letterText) await page.locator('#cover_letter').fill(job.letterText);
  for (const [re, v] of job.extraText || []) {
    const id = await page.evaluate(([src, flags]) => {
      const re = new RegExp(src, flags);
      const l = [...document.querySelectorAll('[id$="_label"]')].find(e => re.test(e.textContent.replace(/\s+/g, ' ').trim()));
      return l ? l.id.replace(/_label$/, '') : null;
    }, [re.source, re.flags]);
    if (!id) { issues.push(`no question ${re}`); continue; }
    await page.locator(`[id="${id}"]`).fill(v);
  }
  // Radio questions: fieldset[role=radiogroup] labelled by the question's label id; options are div[role=radio] with a text span
  // (labels also carry hidden "SVGs not supported" text, so match the option's own span, not the whole label).
  for (const [re, o] of job.picks || []) {
    const ok = await page.evaluate(([src, flags, osrc, oflags]) => {
      const re = new RegExp(src, flags), ore = new RegExp(osrc, oflags);
      document.querySelectorAll('[data-wpick]').forEach(e => e.removeAttribute('data-wpick'));
      for (const g of document.querySelectorAll('fieldset[role=radiogroup]')) {
        const l = document.getElementById(g.getAttribute('aria-labelledby'));
        if (!l || !re.test(l.textContent.replace(/\s+/g, ' ').trim())) continue;
        const txt = r => (r.getAttribute('aria-labelledby') || '').split(' ').filter(i => i.startsWith('radio_label_')).map(i => document.getElementById(i)?.textContent || '').join(' ').trim();
        const opt = [...g.querySelectorAll('[role=radio]')].find(r => ore.test(txt(r)));
        if (opt) { opt.setAttribute('data-wpick', '1'); return true; }
        return false;
      }
      return false;
    }, [re.source, re.flags, o.source, o.flags]);
    if (!ok) { issues.push(`no option ${o} in group ${re}`); continue; }
    const el = page.locator('[data-wpick="1"]');
    await el.click();
    if ((await el.getAttribute('aria-checked')) !== 'true') issues.push(`option ${o} for ${re} did not register`);
  }
}

// Recrur public application forms. Dry-run only support was added for the Teamit workflow test.
async function fillRecrur(page, job, issues) {
  await page.getByRole('button', { name: /^Deny$/i }).click({ timeout: 3000 }).catch(() => {});
  await page.locator('#user-firstName').fill(ME.first);
  await page.locator('#user-lastName').fill(ME.last);
  await page.locator('input[type=email]').first().fill(ME.email);
  await page.locator('#user-phoneCountryCode').selectOption({ label: `${ME.country} +49` }).catch(async () => {
    await page.locator('#user-phoneCountryCode').selectOption({ label: /Germany.*\+49/ });
  });
  await page.locator('input[type=tel]').first().fill(ME.phoneLocal);
  await page.locator('textarea').first().fill(job.additional || '');
  await page.locator('#application-source').selectOption({ label: job.source || 'Other' });
  await page.waitForTimeout(1500);
  const fileInput = page.locator('input[type=file]').first();
  await fileInput.setInputFiles(RESUME);
  await page.waitForTimeout(1000);
  const uploaded = await fileInput.evaluate(e => e.files.length > 0 && e.files[0].name);
  if (uploaded !== RESUME.split('/').pop()) issues.push('resume file did not attach (visible filename: ' + (uploaded || 'none') + ')');
  const consent = page.locator('input[type=checkbox]').first();
  if (await consent.count() && !(await consent.isChecked().catch(() => false))) {
    await page.locator('.form-group.check-wrap .checkbox').first().click();
    if (!(await consent.isChecked().catch(() => false))) issues.push('privacy-processing checkbox did not register');
  }
}

// Lever: fixed `name=` attributes for core fields; custom "cards" questions are matched by their visible question text.
async function fillLever(page, job, issues) {
  await page.waitForSelector('input[name=name]', { timeout: 30000 });
  await page.getByRole('button', { name: /^accept$/i }).first().click({ timeout: 2000 }).catch(() => {});
  await page.locator('input[name=resume]').setInputFiles(RESUME);
  await page.waitForTimeout(3000); // Lever parses the CV and may prefill fields; we overwrite below
  const set = async (sel, v, req = true) => { const el = page.locator(sel).first(); if (await el.count()) await el.fill(v); else if (req) issues.push('missing ' + sel); };
  await set('input[name=name]', ME.name);
  await set('input[name=email]', ME.email);
  await set('input[name=phone]', ME.phone);
  const locIn = page.locator('input[name=location]');
  if (await locIn.count()) { await locIn.click(); await locIn.pressSequentially('Helsinki', { delay: 60 }); await page.locator('.dropdown-location').filter({ hasText: /Helsinki/ }).first().click({ timeout: 5000 }).catch(() => {}); }
  await set('input[name=org]', '', false); // leave current company blank (doctoral researcher; avoid guessing)
  await set('input[name="urls[LinkedIn]"]', ME.linkedin, false);
  await set('input[name="urls[GitHub]"]', ME.github, false);
  const letterPath = `${BASE}/letters/${job.letterFile}`;
  const letter = fs.readFileSync(letterPath, 'utf8');
  for (const [re, v] of job.cards || []) {
    const q = page.locator('.application-question, li').filter({ hasText: re }).last();
    const inp = q.locator('input[type=text], textarea').first();
    if (await inp.count()) await inp.fill(v); else issues.push('card not found ' + re);
  }
  // cover letter: file input inside the "COVER LETTER" section if present, and text in Additional information
  const clFile = page.locator('.application-question, li').filter({ hasText: /cover letter/i }).locator('input[type=file]').first();
  if (await clFile.count()) await clFile.setInputFiles(letterPath).catch(() => {});
  const add = page.locator('textarea[name=comments]');
  if (await add.count()) await add.fill(letter);
  else { const q = page.locator('.application-question, li').filter({ hasText: /ADDITIONAL INFORMATION/i }).last().locator('textarea').first(); if (await q.count()) await q.fill(letter); else issues.push('no additional-info textarea'); }
}

const SUBMIT = /^(submit application|submit|send application|lähetä hakemus|lähetä)$/i;
async function submitAndWait(page, job) {
  const btn = page.getByRole('button', { name: SUBMIT }).last();
  const alt = page.locator('input[type=submit]').last();
  if (job.manual) { // the form asks for something only the user should write: they finish it and click Submit
    await page.bringToFront();
    log(job.id, 'ACTION NEEDED: please write the remaining answer yourself, then click Submit in the browser window (', job.manual, ')');
  } else {
    if (await btn.count()) await btn.click(); else await alt.click();
    log(job.id, 'submit clicked; if a reCAPTCHA appears, please solve it in the browser window');
  }
  const ok = /thank you|thanks for applying|application (was |has been )?(submitted|received)|kiitos|we.ve received|successfully/i;
  const deadline = Date.now() + 10 * 60 * 1000;
  let resubmitted = false, errStreak = 0;
  while (Date.now() < deadline) {
    await page.waitForTimeout(2000);
    const body = await page.locator('body').innerText().catch(() => '');
    if (/confirmation/.test(page.url()) || ok.test(body)) return 'submitted';
    // Teamtailor (and others) may require clicking a link sent by email before the application counts
    if (/confirm your (email|application)|check your (inbox|email)|verify your email|sent you an email|vahvista/i.test(body)) return 'submitted-pending-email';
    const err = await page.locator('[class*=error]:visible, [role=alert]:visible').allInnerTexts().catch(() => []);
    const errs = err.map(s => s.trim()).filter(s => s && !/recaptcha/i.test(s));
    // only treat errors as final once they persist (forms show transient "Required" hints while submitting)
    errStreak = errs.length ? errStreak + 1 : 0;
    if (/already (applied|submitted)|olet jo hakenut/i.test(body)) return 'already applied';
    if (errStreak >= 4 && !job.manual) return 'validation: ' + errs.join(' | ').slice(0, 400);
    // after the human solves a checkbox captcha, some forms need submit pressed again
    const solved = await page.evaluate(() => [...document.querySelectorAll('textarea[name=g-recaptcha-response]')].some(t => t.value)).catch(() => false);
    if (solved && !resubmitted && Date.now() > deadline - 9.5 * 60 * 1000) {
      resubmitted = true;
      if (await btn.isVisible().catch(() => false)) await btn.click().catch(() => {});
    }
  }
  return 'timeout waiting for confirmation';
}

// Append a row to the repo's application log after each confirmed submission.
const LOGFILE = new URL('../logs/applied/applications.md', import.meta.url).pathname;
function appendLog(job) {
  const meta = job.meta || {};
  const d = new Date();
  const day = d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Helsinki' });
  const time = d.toLocaleTimeString('en-GB', { timeZone: 'Europe/Helsinki', hour: '2-digit', minute: '2-digit' });
  let txt = fs.readFileSync(LOGFILE, 'utf8');
  if (!txt.includes(`## ${day}`)) txt = txt.trimEnd() + `\n\n## ${day}\n\n| Time | Company | Role | Platform | Status | Quirks (vs. norm) |\n|---|---|---|---|---|---|\n`;
  const status = '⚪ Applied ' + d.toLocaleDateString('en-GB', { timeZone: 'Europe/Helsinki', month: 'short', day: 'numeric' }).replace(/^(\d+) (\w+)$/, '$2 $1'); // e.g. "⚪ Applied Dec 14" (log convention: ⚪ applied, 🔴 rejected, 🟠 role closed)
  const row = `| ${time} | ${meta.company || job.id} | ${(meta.title || '').replace(/\|/g, '\\|')} | ${job.platform} | ${status} | ${(meta.quirks || '—').replace(/\|/g, '/')} |`;
  // insert after the last table row of today's section
  const lines = txt.split('\n'); const h = lines.findIndex(l => l === `## ${day}`);
  let i = h + 1; while (i < lines.length && !lines[i].startsWith('|')) i++; while (i < lines.length && lines[i].startsWith('|')) i++;
  lines.splice(i, 0, row);
  fs.writeFileSync(LOGFILE, lines.join('\n'));
}

// ---------- main ----------
const ids = only.length ? only : Object.keys(JOBS);
const profileDir = process.env.JOBAPP_PROFILE || (DRY ? `${BASE}/chrome-profile-dry` : `${BASE}/chrome-profile`);
const ctx = process.env.JOBAPP_CDP_URL
  ? await chromium.connectOverCDP(process.env.JOBAPP_CDP_URL).then(b => b.contexts()[0])
  : await chromium.launchPersistentContext(profileDir, { channel: 'chrome', headless: HEADLESS, viewport: null, args: ['--start-maximized'] });
const resultsFile = process.env.JOBAPP_RESULTS || `${BASE}/results.json`; // set for dry runs alongside a live run
const results = fs.existsSync(resultsFile) ? JSON.parse(fs.readFileSync(resultsFile)) : {};
for (const id of ids) {
  const job = { id, ...JOBS[id] };
  if (!JOBS[id]) { log('unknown job', id); continue; }
  if (!DRY && /^submitted/.test(results[id]?.status || '')) { log(id, 'already submitted, skipping'); continue; }
  const page = process.env.JOBAPP_CDP_URL
    ? (ctx.pages().find(p => p.url().startsWith(job.url)) || await ctx.newPage())
    : await ctx.newPage();
  const issues = [];
  try {
    await page.bringToFront();
    await page.goto(job.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2500);
    if (job.platform === 'greenhouse') await fillGreenhouse(page, job, issues);
    else if (job.platform === 'ashby') await fillAshby(page, job, issues);
    else if (job.platform === 'lever') await fillLever(page, job, issues);
    else if (job.platform === 'aiven') await fillAiven(page, job, issues);
    else if (job.platform === 'curriculo') await fillCurriculo(page, job, issues);
    else if (job.platform === 'workable') await fillWorkable(page, job, issues);
    else if (job.platform === 'asteroid') await fillAsteroid(page, job, issues);
    else if (job.platform === 'talentadore') await fillTalentAdore(page, job, issues);
    else if (job.platform === 'jobylon') await fillJobylon(page, job, issues);
    else if (job.platform === 'recrur') await fillRecrur(page, job, issues);
    else await fillTeamtailor(page, job, issues);
    await page.waitForTimeout(1500);
    const emptyReq = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('input, textarea, select')) {
        if (['hidden', 'submit', 'button', 'search'].includes(el.type) || el.name === 'g-recaptcha-response' || /recaptcha/.test(el.id)) continue;
        if (el.offsetParent === null && el.type !== 'file') continue;
        const req = el.required || el.getAttribute('aria-required') === 'true';
        if (!req) continue;
        let filled = el.type === 'checkbox' || el.type === 'radio' ? [...document.querySelectorAll(`input[name="${CSS.escape(el.name)}"]`)].some(x => x.checked) : el.type === 'file' ? el.files.length > 0 || !!el.closest('div')?.querySelector('[class*=file], [class*=attachment]')?.textContent.trim() : !!el.value;
        // react-select (Greenhouse) clears its <input> after a pick; the chosen value lives in a sibling element
        if (!filled && el.getAttribute('role') === 'combobox') filled = !!el.closest('[class*=select__control], [class*=-control]')?.querySelector('[class*=single-value], [class*=singleValue], [class*=multi-value]')?.textContent.trim();
        if (!filled) out.push((el.labels?.[0]?.textContent || el.getAttribute('aria-label') || el.name || el.id).replace(/\s+/g, ' ').trim().slice(0, 120));
      }
      return [...new Set(out)];
    });
    if (emptyReq.length) issues.push('EMPTY REQUIRED: ' + emptyReq.join(' || '));
    await page.screenshot({ path: `${BASE}/shots/${id}-filled.png`, fullPage: true });
    log(id, 'filled', issues.length ? 'ISSUES: ' + issues.join('; ') : 'ok');
    if (DRY) { results[id] = { ...(results[id] || {}), dryIssues: issues }; if (!KEEP_OPEN) await page.close(); continue; }
    if (issues.length) { results[id] = { status: 'not submitted (fill issues)', issues }; continue; } // leave tab open
    const status = await submitAndWait(page, job);
    await page.screenshot({ path: `${BASE}/shots/${id}-after.png`, fullPage: true }).catch(() => {});
    results[id] = { status, at: new Date().toISOString() };
    if (status === 'submitted') appendLog(job);
    if (status === 'submitted-pending-email') { log(id, 'ACTION NEEDED: confirm via the link emailed to', ME.email); job.meta = { ...(job.meta || {}), quirks: ((job.meta || {}).quirks || '') + ' Email confirmation link required (user clicks it).' }; appendLog(job); }
    log(id, '=>', status);
    if (/^submitted/.test(status)) await page.close();
  } catch (e) {
    results[id] = { status: 'error', error: String(e).slice(0, 300), issues };
    log(id, 'ERROR', String(e).slice(0, 300));
  }
  fs.writeFileSync(resultsFile, JSON.stringify(results, null, 1));
}
fs.writeFileSync(resultsFile, JSON.stringify(results, null, 1));
log('done');
const pending = ids.filter(id => results[id] && !/^submitted/.test(results[id].status));
if (!process.env.JOBAPP_CDP_URL && ((DRY && !KEEP_OPEN) || HEADLESS || (!pending.length && !KEEP_OPEN))) await ctx.close(); // --keep-open is for visible dry-run review
else log('leaving browser open for:', pending.join(', '));
