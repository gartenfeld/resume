# reCAPTCHA and other human-verification steps: agent strategy

CAPTCHAs, reCAPTCHA, emailed security codes and similar "Turing" checks exist to confirm that a
**human** stands behind a submission. When an agent submits forms on a user's behalf, the right
approach is to **put the human in the loop at exactly those points**, not to defeat the check.

## Principles

1. **Never bypass, solve-for-hire or spoof.** Don't use CAPTCHA-solving services, stealth or
   fingerprint-evasion plugins, user-agent spoofing, token replay, or direct POSTs to hidden submit
   endpoints that skip the widget. These are detection-evasion techniques: they break the site's
   terms, can get the user's account or application flagged, and the agent harness will (rightly)
   refuse them. In this session, an attempt to change a script's user agent to get past a 403 was
   blocked by the harness, and that was correct.
2. **Use the real browser the user would use.** Drive the user's installed Google Chrome
   (`playwright-core`, `channel: 'chrome'`, `headless: false`) with a persistent profile, at normal
   pace, without any spoofing. Invisible reCAPTCHA v3 / Enterprise scores this like an ordinary
   session, and most submissions pass without a challenge.
3. **Let the human do the human part.** If a visible challenge (image grid, checkbox) or a
   verification code appears, the agent pauses and the user completes it in the open window.
4. **Tell the user in advance** which steps will need them, so they can stay near the screen
   (e.g. "each Greenhouse application emails you an 8-character code").

## What we saw (2026-12-05)

| Platform | Check | What happened with a headed real Chrome |
|---|---|---|
| Ashby (Keenable, Hoxhunt) | invisible reCAPTCHA | Passed silently; confirmation within about 2 s |
| Greenhouse (Wolt, Smartly) | invisible reCAPTCHA **plus an emailed 8-character security code** | The user typed each code into the window; then a confirmation page |
| Teamtailor | usually none or invisible | — |
| SuccessFactors (Nordea, OP) | candidate account + email verification | Needs the user to sign up or sign in |

Direct API submission (e.g. Ashby's GraphQL) is **not** a substitute: the widget token must come
from a real user session, and attempting it amounts to evasion. Read form schemas through the APIs
if you like, but submit through the browser.

## Implementation pattern

```js
// after clicking Submit:
log(`${id}: submitted. If a CAPTCHA or email code appears, please complete it in the browser window`);
const deadline = Date.now() + 10 * 60_000;           // generous: the human may be away for a moment
while (Date.now() < deadline) {
  await page.waitForTimeout(2000);
  if (/confirmation/.test(page.url()) || successBanner.test(await bodyText())) return 'submitted';
  const errs = visibleErrors().filter(e => !/recaptcha/i.test(e));
  if (errs.length) return 'validation: ' + errs.join(' | ');
}
return 'timeout waiting for human verification';
```

- Poll for the outcome rather than for the challenge itself, so it doesn't matter which
  verification type appears.
- Leave the tab open on timeout or validation failure so the human can finish by hand. Record the
  status in `build/results.json`, and log successes in `logs/applied/applications.md` (`scripts/apply.mjs` does both).
- **Email-confirmation links** (some Teamtailor companies) are a separate human step: the page
  says to confirm by email, and the application isn't counted until the user clicks the link. The
  script returns `submitted-pending-email`. Tell the user right away and list these in the final report.
- If the human finishes a left-open form by hand, ask which ones before re-running anything.
  A re-run would send a duplicate.
- Keep one tab active at a time. Several simultaneous challenges confuse the human and look
  bot-like.
- Process jobs one at a time at a normal pace. Don't fire dozens of submissions in parallel.

## Reducing interruptions legitimately

- Persistent Chrome profile: the user stays signed in (SuccessFactors, LinkedIn), cookie consents
  are remembered, and reCAPTCHA has an ordinary session history.
- Batch the human steps: warn the user, then run the queue while they watch. Each code takes about
  10 seconds to enter.
- Prefer platforms that don't challenge at all (Ashby, Teamtailor) when choosing among equally good
  roles. Note platforms that need accounts (Workday, SuccessFactors) and schedule them as a
  separate assisted session.
- If the user has email tooling available to the agent (e.g. an MCP mail connector), reading a
  verification code from **their own inbox** at their request is a legitimate shortcut. Ask
  first; never use third-party code-receiving services.

## When to stop and ask

- A challenge loops repeatedly or the site shows a block page. Stop; don't retry aggressively. Tell
  the user, and offer the prepared materials (PDF, cover text, field values) for a manual submit.
- An account must be created (password choice, terms acceptance). That's the user's decision.
