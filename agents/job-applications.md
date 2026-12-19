# Agent playbook: finding and submitting job applications

## Quick start for a new coding agent

Before acting, read this playbook, `recaptcha-and-human-verification.md`,
`../scripts/README.md`, `../logs/particulars.md`, and the current
`../logs/applied/applications.md`. Treat these as the workflow and user-preference source of
truth; older batch JSON and scan outputs are historical leads, not proof a job is still open.

Repo map: `../scripts/scan-ats-boards.sh` discovers Greenhouse/Ashby/Lever roles;
`../scripts/apply.mjs` supports assisted form fill and dry runs; `../scripts/inspect-forms.mjs`
and `../scripts/form-text.mjs` inspect forms; `../scripts/tailor-resume.sh` creates an isolated
one-page PDF. Keep all generated work in ignored `../build/`. Use `JOBAPP_DIR` for a separate
run directory and `JOBAPP_RESULTS` for isolated dry-run results. Do not edit `src/resume.tex`
for one application.

For every candidate: check employer-owned live listing and application URL; check applications to
the company in the last two weeks; apply the fit rules below (especially Finnish employment
contract and account-platform skips); inspect questions; run `node scripts/apply.mjs --dry
--headless <id>`; open and inspect the resulting screenshot and issues. The user's established
authorization for this workflow includes entering their known application details and uploading
the current resume PDF to a suitable employer ATS as part of testing/preparing the application; do
not ask again for that routine step. The default machine-plus-human workflow is: after a clean,
reviewed dry run, submit automatically for roles that pass the repo's fit rules. If submission
needs no human step and success is confirmed, close the page. If CAPTCHA, emailed code, or
another human verification is required, leave the live page open for the user and report the
specific step. Never solve/bypass CAPTCHAs. Optional fields may remain empty. Aim to fill the
application; an answer is acceptable unless it is obviously contradictory to known facts. Re-fetch the live role in a fresh browser session if
an earlier tab/session has disappeared—do not rely on a stale scan or claim live verification
without seeing it.

### Visible Chrome in Codex

`--dry --headless` and `inspect-forms.mjs` are deliberately invisible; they only prepare and
check the form. For the live run, omit `--headless` so `apply.mjs` launches a maximized headed
Chrome window. In this environment, launching Chrome inside the default sandbox can abort with a
Crashpad `SIGABRT`/permission error, so run the headed workflow with the desktop's approved
unsandboxed execution. Give each run its own `JOBAPP_PROFILE` and `JOBAPP_RESULTS` under ignored
`build/<job>/` so it neither locks nor overwrites another session. Do not also open the same job
in a second blank tab in the default Chrome profile: Playwright's headed run uses its own profile,
and the duplicate default-profile tab stays blank while the script fills the other window. Confirm
the live run by its `filled`/`=> status` output and results file. On success it closes the page and
window; on a CAPTCHA or other human challenge it leaves the headed page open.

### Apply optimistically when experience is a stretch (2026-12-17)

Do not self-reject a role because the applicant has an experience gap, including a stated
preference or required-years criterion, if the application can be completed truthfully. Apply
anyway and present the strongest relevant experience honestly; briefly explain the gap where
useful. For required screening questions about a specific experience, answer accurately (including
"No" or the closest accurate option), then continue if the form permits submission. Never claim
production LLM experience, years, skills, or tool use that the profile does not support. Hard
constraints still apply: do not fake a Finnish employment arrangement, work authorization,
language ability, or any other factual answer.

### Current application-preparation scope (2026-12-17)

The user's request to find a role and test the process uses the established application
workflow, including dry-run form fill with their known details and tailored resume. Follow the
stored particulars and established safeguards without re-asking permission for routine form
entry/upload or automatic submission after dry-run review when the role is eligible. Successful
submissions should close their page; human verification should leave it open. The prior attempt
to verify Hoxhunt via Ashby API returned an empty/non-JSON response, and the earlier browser tab
was unavailable in the next turn. Reopen the employer page in a fresh browser session and verify
the live listing before treating it as a candidate.

Lessons from an agent session (2026-12-05) that found roles with the Keenable search API,
tailored this LaTeX resume, and submitted applications through ATS forms (Ashby, Greenhouse,
Teamtailor) in a real Chrome window with a human in the loop.

Related: [recaptcha-and-human-verification.md](recaptcha-and-human-verification.md).

Repo context: resume LaTeX source is `src/resume.tex`; Markdown content is in `content/`
(contact details in `content/CONTACT.md`; GitHub handle `gartenfeld` comes from the git remote).

### Repo layout for job-application work

| Path | What | Git |
|---|---|---|
| `agents/` | Agent docs: this playbook and the reCAPTCHA/human-verification strategy. Keep them updated as you learn. | tracked |
| `scripts/` | Reusable tools: `apply.mjs`, `inspect-forms.mjs`, `scan-ats-boards.sh`, `tailor-resume.sh` (see `scripts/README.md`). Run these; don't fork throwaway copies elsewhere. | tracked (`scripts/node_modules/` ignored) |
| `logs/applied/applications.md` | Short log of every **successful** application: date, local time, company, role, platform, quirks. `apply.mjs` adds a row automatically after each confirmed submission; add rows by hand for anything submitted another way. | tracked |
| `logs/particulars.md` | Standing answers the user gave for form questions the resume doesn't cover (location, work rights, salary, start date, Finnish level, what to skip). **Read it before asking the user anything; add new answers to it.** | tracked |
| `build/` | All working files: tailored PDFs, letters (`build/letters/`), Chrome profiles, screenshots (`build/shots/`), `build/results.json`, run logs, batch files (`build/batch2.json`). Default for `JOBAPP_DIR`. | ignored (`/build/` in `.gitignore`; `src/build/` and `templates/build/` are separate LaTeX outputs) |

## 1. Ground rules

- **Proceed until the application goal is complete.** Do not pause for confirmation or send interim progress reports. Carry out the workflow through confirmed submission. If an ATS platform or browser-control tool is unsupported or unavailable, fix or extend `scripts/apply.mjs` and use another available automation path (such as the repo's Playwright/Chrome workflow) rather than stopping. If one role cannot proceed, find another eligible live role and continue; when the user requests a count, keep searching and applying until that many applications are confirmed submitted. Do not count drafts, filled forms, pending email confirmation, or blocked submissions toward the count. If a human-only step is required, leave the live form open and continue with other eligible applications where possible; report only remaining blockers after exhausting available alternatives. Never call preparation or form filling a completed application.
- **Track every application immediately.** After a submission, write it to `logs/applied/applications.md` with the actual role, platform, date, and outcome; distinguish confirmed submissions from email-confirmation-pending applications. Do this before moving to the next role.
- **Applications are outward-facing and irreversible.** You can't withdraw a submitted
  application, and duplicates look bad to recruiters. Settle the scope before submitting anything:
  - **One application per company within a rolling two-week period** (user preference). Pick the best-fit role and check the application log for recent submissions before applying.
  - Ask for personal facts once, up front, in a single batch: current city, work authorization /
    visa sponsorship, salary expectation, notice period / start date, demographic-survey
    preference, office attendance. Never guess these. Stored answers: see the memory file
    `job-application-profile` (Helsinki-based, EU work rights, decline demographics, leave salary
    blank unless required). Don't infer location from the phone prefix (+49) or employer.
    AskUserQuestion takes at most 4 questions, so group related ones. Save answers to memory.
- **Don't invent claims.** The tailored resume may reorder or reword existing content, but must not
  add skills or experience. Cover letters must not claim things the user didn't confirm
  (e.g. "I'm based in X", "I reviewed this").
- **Where things go:** generated or temporary files go in the git-ignored `build/`. Reusable code
  goes in `scripts/`, learnings in `agents/`, and a line per successful application in
  `logs/applied/`. Nothing goes in `/tmp`, and nothing personal goes in tracked files beyond
  what the resume already contains.
- **Disclosure:** from the second batch on (user request), every cover letter or free-text field
  ends with a fine-print note that the application was prepared and submitted automatically by
  the user's own custom agent pipeline (Claude Code + Keenable + Playwright), under their
  supervision. `apply.mjs` keeps this text in the `FINE` constant; generic batch letters must
  include it.
- Drafts are cheap and submissions aren't, so **dry-run every form first** (fill without submitting,
  take a screenshot, read it), then submit.
- Mid-run instructions from the user (such as "one job per company") must take effect
  **immediately**. Your log may lag behind reality. Have a stop mechanism ready before starting a
  batch (see §6).

## 2. Finding roles (Keenable MCP)

- `search_web_pages` with `published_after: "7d"` / `"30d"` works well for recency. Describe the
  ideal page ("senior frontend engineer React position Helsinki office") rather than keywords.
- Aggregators (feeny.ai, applychill, emploive, lvl100, nomado24, talent.com, …) dominate results.
  Use `exclude_domains` to push through to employer pages, or take the company name from the
  aggregator and go to its ATS directly.
- `fetch_page_content` with a `prompt` ("is it still open? deadline? language requirement? direct
  apply URL?") is a cheap way to triage. Use `max_age_hours: 0` for liveness: an indexed copy
  showed a Nordhealth role as open when the live page said "no longer active".
- **Verify that each role is open on the employer's own ATS before applying.** Some
  aggregator-listed roles had already closed (Smartly ChatGPT Ads, a Stora Enso role past its
  deadline, Nordhealth).
- tools.yukai.uk/hiring/... pages list the ATS each company hiring in a country uses.
  Board slugs often differ from brand names (Smartly = `smartlyio`).
- Postings close fast: in one day, Gapps, Finders Seekers (one role), Nordhealth and a Stora Enso role
  had closed. Ashby's listing API also returned Supercell and Verda postings whose
  `/application` pages were 404. Load the actual form before counting a role.
- Flag blockers early: "fluent Finnish required" (Reaktor), recruiter postings with an unnamed
  client, and deadlines within days.

### Public ATS listing APIs (read-only, no auth, plain curl)

| ATS | List jobs | Form schema |
|---|---|---|
| Greenhouse | `GET https://boards-api.greenhouse.io/v1/boards/<board>/jobs` | `…/jobs/<id>?questions=true` |
| Ashby | `GET https://api.ashbyhq.com/posting-api/job-board/<org>` | GraphQL `POST https://jobs.ashbyhq.com/api/non-user-graphql?op=ApiJobPosting` (fields under `applicationForm.sections[].fieldEntries`) |
| Lever | `GET https://api.lever.co/v0/postings/<co>?mode=json` (EU: `api.eu.lever.co`) | — |
| Teamtailor | HTML: `https://<sub>.teamtailor.com/jobs/<id>-<slug>/applications/new` | read the DOM |

Board slugs that worked: Greenhouse `wolt`, `smartlyio`, `alphasense`; Ashby `keenable`,
`hoxhunt`, `swarmia`, `Sievo`, `supercell`, `iceye`, `verda`.

Note: Python's urllib got **403** from the Ashby GraphQL endpoint, but plain `curl` worked. Don't
spoof user agents to get around blocks: the harness refused it, and it's the wrong approach anyway.
Use curl as-is, or read the form in the real browser.

### Fit check (tell the user rather than silently skipping)
- **Skip spy jobs.** Skip intelligence/defence-intel roles: postings needing national or NATO security clearance at the highest level (Top Secret / COSMIC TOP SECRET / "highest level"), or work for intelligence or military customers as the core of the job. Example: ICEYE Forward Deployed AI Engineer, Finland (2026-12-14: highest-level NATO clearance and C2 Finnish). Ordinary "clearance eligibility" or citizenship questions on otherwise normal roles are fine.
- **Hard rule: Finnish employment contract.** Either the company's own Finnish entity/office, or an EoR service (Deel,
  Remote.com, Oyster…) employing the user in Finland. Companies hiring remotely across the EU often use EoR, so
  "anywhere in Europe" roles can qualify. Skip roles whose employing-country list omits Finland, and B2B/contract roles
  abroad. Check this before anything else on remote-Europe roles; if unclear, ask the user.
- Weak fits for this profile (React/TS frontend, full stack, data viz, NLP/LLM, platform):
  backend Go/Kotlin/Cassandra roles (e.g. Wolt Senior SWE with its Go/Cassandra quiz), dbt
  analytics-engineer roles, Go/identity-management (IAM) roles, and roles requiring fluent Finnish (Reaktor).
- Self-rating questions (years of experience, IAM depth, ownership level) need the user's honest
  answers. Use only known facts; do not inflate ratings to make the application look stronger.

## 3. Resume tailoring (future improvement)

For now, application scripts upload the current root `David_Rosson_Resume.pdf`. Per-application
tailoring and recompiling from `src/resume.tex` is a future improvement; do not treat it as a
required step in the application workflow. Applications always upload the root
`David_Rosson_Resume.pdf`; do not substitute PDFs from `build/` or another path.

- Never edit the repo copy for a single application. Copy `src/resume.tex` to `build/<company>/`, edit it there, and build with
  `latexmk -xelatex -outdir=build resume.tex` (it uses fontspec/Arial, so it must be XeLaTeX).
- **Check the page count with `pdfinfo`.** The original is exactly one page; adding one summary
  bullet spilled onto page 2. Merge a new point into an existing bullet instead of adding a line.
- Useful edits: move JD-relevant keywords to the front (Agentic Engineering, LLMs, NLP, Web
  scraping, Data Engineering, Distributed Systems) and mention AI-agent workflows in the summary.

## 4. Form automation (Playwright + the user's Chrome)

Setup: `cd scripts && npm install` (see `scripts/README.md`), then
`chromium.launchPersistentContext('build/chrome-profile', { channel: 'chrome', headless: false })`.
This uses the installed Google Chrome, so there's no browser download.

Workflow:
1. **Inspect**: load each form headlessly and dump `label → input type → required` for every
   field. This finds the questions to put to the user.
2. **Configure** per job: label regex → value. Mark optional fields so a missing optional field
   isn't counted as an error. The same question can be a select on one company's form and free
   text on another (e.g. Smartly's visa question is a text input).
3. **Dry run** with `--dry --headless`: fill, take a full-page screenshot, list issues. Read the
   screenshots.
4. **Live run** in the background with a visible window. Record each result in
   `build/results.json`, skip anything already `submitted`, and confirm success from the
   post-submit screenshot.

### Platform specifics

**Greenhouse (job-boards.greenhouse.io, new React boards)**
- Fixed ids: `#first_name`, `#last_name`, `#email`, `#phone`, `#country`, `#candidate-location`,
  `input[type=file]#resume`, `input[type=file]#cover_letter`.
- `#country` is the **phone dial-code picker** (options look like "Germany +49"). Match it to the
  phone number's country, not to where the user lives. Residence goes in Location (City).
- Selects are react-select: click the input, optionally type, then click a `.select__option`.
  **Don't use `[role=option]`**: the hidden intl-tel-input list also uses that role, and Playwright
  times out on invisible items.
- Location (City) autocompletes: type "Helsinki", wait about 1.5 s, pick the option.
- **After Submit, Greenhouse emails an 8-character security code** to the applicant. The human
  types it in the window. Warn the user before the run that each Greenhouse application needs one.
- Success: the URL contains `/confirmation`, and the page says "Thank you for applying".
- Smartly forms include a required EEO/demographic survey ("I don't wish to answer" is available)
  and a required consent checkbox for it.

**Ashby (jobs.ashbyhq.com/<org>/<id>/application)**
- The first `input[type=file]` is the "Autofill from resume" dropzone, **not** the resume field.
  Use `input[type=file][id*=resume]` (or the second file input).
- Yes/No questions are toggle **buttons**: find the field container by its label text, then
  `getByRole('button', { name: 'Yes', exact: true })`.
- Invisible reCAPTCHA v3: in a real headed Chrome, submission went through within about 2 s with no
  challenge. Success banner: "Your application was successfully submitted".
- Company-specific required fields: Keenable requires a GitHub URL; Swarmia requires LinkedIn plus
  "Why do you want to work at Swarmia?"; Sievo requires an "agentic workflow you've implemented"
  essay, a start date and a salary; Air Apps requires a start date.
- **Use the form schema, not just labels.** `POST https://jobs.ashbyhq.com/api/non-user-graphql?op=ApiJobPosting`
  (operation `ApiJobPosting`, fields `applicationForm.sections.fieldEntries { isRequired field }`) returns
  every field's `path`, `type` (String, LongText, Number, Date, Phone, Url, Location, Boolean,
  ValueSelect, MultiValueSelect, File), title, required flag and options. Each DOM field container has
  `data-field-path="<path>"`, so fields can be targeted exactly. `apply.mjs` runs `ashbySchemaPass`
  after the label-based fill: it answers still-empty required fields by type from `ASHBY_DEFAULTS`
  (the values in `logs/particulars.md`) plus per-job `extra.answers`, and reports `UNANSWERED:` or
  `UNFILLED REQUIRED:` otherwise. Fetch it **inside the page** (`page.evaluate(fetch)`): Python urllib got 403.
  Don't request `descriptionPlain` on `FormFieldEntry`; that field doesn't exist and the whole query fails.
- **Location typeahead** (`ashby-application-form-input-autocomplete`, "Start typing..."): `fill()`
  shows no suggestions. Type with `pressSequentially` (real key events), then click the
  `[role=option]` containing "Finland". Some forms list **countries only**, so retry with "Finland" (the
  user had to do this by hand for 5 forms in batch 2). The field only counts as filled when the
  value is a chosen suggestion ("Helsinki, Uusimaa, Finland"). Typed text alone is rejected on submit.
- Single-selects with many options render as radios; a few render as a combobox. MultiValueSelect
  renders as checkboxes. Click the `label` whose text is the chosen option.
- Required consent questions vary: interview-recording / "AI Notetaker" consent (WandAI, Dash0),
  Mapbox's privacy-policy checkbox (a MultiValueSelect with one option).
- Polar's form had no `button` named Submit or `input[type=submit]` the script could find. Inspect
  the submit control when a form errors at the submit step.
- Some Ashby forms ask for a desired salary (required number), a SUPO security-check country
  history (ICEYE), or a long free-text question (Sievo: describe an agentic workflow). These need
  user input or a carefully truthful answer.

**Teamtailor (`<co>.teamtailor.com` or a custom domain)**
- Success text: "Thanks for applying" (not "Thank you"). An early regex missed it, and the user had
  to report Swarmia's (Ashby) "Thanks for applying to Swarmia!" by hand. Match both.
- Dismiss the cookie banner first. Labels are "First name", "Last name", "Email", "Phone",
  "Upload resume"/"Upload CV", plus a "Cover letter" textarea and a required privacy checkbox
  (sometimes in Finnish: "tietosuojakäytännön").
- **Email confirmation**: some Teamtailor companies (NestAI, Codento, IQM, QuTwo) show a "confirm
  your email" page after submit. The application only counts once the user clicks the emailed link.
  `submitAndWait` returns `submitted-pending-email`, logs it, and the final report must list these
  so the user can click the links.
- The `/applications/new` path works for most; some custom domains render the form differently.
  Inspect before configuring.

**Lever (jobs.lever.co/<co>/<id>/apply)**
- Fixed `name=` attributes: `name`, `email`, `phone`, `location`, `org`, `urls[LinkedIn]`,
  `urls[GitHub]`, `resume` (file), `comments`. Custom questions are "cards"
  (`cards[<uuid>][field0]`): match them by the question text of their `.application-question`/`li`.
- Upload the resume **first**: Lever parses it and pre-fills fields, then overwrite them.
- "Additional information" is the place for the cover letter text. The cover-letter file input sits in
  its own section.
- The location input is an autocomplete (`.dropdown-location`). It's optional on most forms.
- Load with `domcontentloaded`. `networkidle` timed out on Netlight's board.
- Netlight required an expected graduation year, which the resume doesn't state. It was swapped for Oura rather
  than guessing.

**Greenhouse comboboxes load slowly**: geocoded Location (City) options can take more than 1.5 s. `ghTypeSelect`
polls for up to 6 s. React-select clears its `<input>` after a pick, and the value lives in
`.select__single-value` inside `.select__control`. The empty-required guard checks there.
Don't use a `[class*=container]` ancestor: `select__input-container` matches first.

**SAP SuccessFactors (careers.nordea.com, op-careers.fi)**
- Requires a candidate account (email, password, email verification). That's the user's decision
  and a manual step. Open the page in the visible browser, let the user sign in, then fill.

## 5. Success detection pitfalls

- Don't accept a confirmation regex match on its own: check the URL or banner and keep the
  after-submit screenshot. A broad regex like `/successfully/` can match unrelated page text.
- Validation errors appear in `[class*=error]` / `[role=alert]`. Filter out reCAPTCHA notices.

## 6. Controlling a running batch

- A background `node apply.mjs a b c …` processes its queue in order. Stopping it cleanly mid-run:
  - Kill only after the current submission has resolved. Killing while the human is typing a code
    loses that application.
  - Better: have the script check a **control file** (e.g. `build/STOP` or a skip list)
    before each job, so queue changes apply without killing the browser.
  - In this session the stop came too late: three applications to the same company went out
    before "one per company" was applied. **Default to one per company and queue jobs one company
    at a time.**
- Log lines can lag; read `results.json` as the source of truth.

## 7. Final report

For each role: company, title, link, posted date, deadline, and status (submitted / waiting on
human verification / fill issues / skipped and why). Point out duplicates and anything that needs
the user's follow-up.

## 8. Cover letters

- Keep a shared intro (PhD at the University of Helsinki on containerised data-intensive systems;
  senior roles at Cloudera, ResearchGate, Ultimate.ai, Vivy) plus one paragraph per company and an
  "AI-native workflow" sentence. The user asked to very conciselly cite this agent-driven application process as
  the example.
- Some forms take a file (Greenhouse cover letter, Ashby "additional files"), others a textarea.
  Generate `.txt` files in `build/letters/` and use them for both.
- Answer free-text screening questions truthfully and specifically. If the honest answer is
  unknown, ask the user rather than inventing one.

## 9. Robust field matching (lessons from broken dry runs)

- **Label to input must be positional.** Many Ashby and Teamtailor labels aren't linked to their
  inputs (`getByLabel` finds nothing). A fallback that climbs to the parent container and takes
  "the first input inside" picked the wrong fields: Sievo's *Full name* got the "where did you hear"
  text, its *Resume* slot got the cover letter, and ICEYE's *Name* got "Helsinki, Finland". Fix: find
  the smallest element whose text matches the label, then take the first matching input that
  **follows it in document order** (`compareDocumentPosition`) within up to 5 ancestor levels.
  Use the same rule for radio, checkbox and button groups (`pickInGroup`), then **check that the
  choice registered** (`checked` / `aria-pressed="true"`).
- Ashby comboboxes (`placeholder="Start typing..."`, e.g. Location, "Where did you hear…") only
  list options after typing a matching prefix. Options render as `[class*=option]` (not always
  `role=option`). "Web" gave no results on Sievo; "Ot" → "Other" worked.
- Ashby "desired salary" may be **per month** (ICEYE says so in its help text). Read field
  descriptions before entering numbers.
- Read security-check questions literally. ICEYE asks for **citizenship** and **permanent
  residency** (two separate required fields), not countries lived in. The user holds **German (EU)
  and Australian** passports (2026-12-14); always lead with German, so don't skip roles over these questions. For the residency field, ask
  the user in those exact terms if it's not covered in `logs/particulars.md`.
- Teamtailor checkbox groups (e.g. "Locations: Helsinki / Tampere") are required groups. Tick
  them via the group label. `getByLabel(/^Helsinki$/)` silently failed.
- Teamtailor showed `&` from a cover letter as `&amp;`. Avoid `&` in letter text.
- Guard before submitting: list every visible `required` / `aria-required` input that's still
  empty, and refuse to submit if there are any. This catches what per-field configs miss.
- Checkbox rule: tick ordinary required application checkboxes, including privacy-processing
  acknowledgements such as Teamit's “Teamitin henkilötietojen käsittely rekrytoinnissa”. Keep
  CAPTCHA controls for the human and do not infer answers to demographic or screening questions.
- Always **read the dry-run screenshots**. "filled ok" in the log hid two misfilled forms.

## 10. Browser and process hygiene

- `JOBAPP_RESULTS=build/results-dry.json` points a dry run at its own results file, so it can run
  next to a live run without overwriting `results.json`.

- A persistent Chrome profile can only be used by one instance at a time
  (`ProcessSingleton … profile in use`). Use a separate profile for dry runs, and close the live
  browser when a run finishes with nothing pending. Otherwise the next run fails to launch.
- To kill only the automation browser: `pkill -f "user-data-dir=.*/build/chrome-profile( |$)"`.
  Never kill the user's own Chrome.
- When a run is killed, its final `results.json` write can overwrite manual corrections. Re-apply
  them after the process exits.

## 11. Batch-2 lessons (2026-12-05)

- **Dry-run "ok" is not enough.** The DOM `required` guard missed most Ashby required fields
  (Ashby doesn't set `required`/`aria-required` on radios, typeaheads and button groups), so 9 of 17
  "ok" dry runs failed validation on submit. The schema pass (§4, Ashby) now verifies required fields
  against the API instead.
- When a live submit fails validation, the tab stays open. The user may finish it by hand.
  **Ask which ones they submitted before re-running**, to avoid duplicates. Log those as
  "completed by user".
- Letter path bug: batch ids already carry the `b2-` prefix, so letters are `letters/<id>.txt`.
  Prefixing again silently dropped every letter. Assert that the letter file exists for each job.
- New standing answers (recording consent, relocation, English C2, 10+ years, notice up to 4 weeks,
  automation tools) are in `logs/particulars.md`.

## 12. Batch-3 lessons (2026-12-05)

- **Delegate discovery** to one background agent with an explicit exclusion list (every company already
  applied to or skipped), the allowed platforms, and an output file (`build/batch3-candidates.json`
  with `required_questions` per role). Took about 15 min and 90 tool calls, and kept the board dumps out of the main context.
  Then pick 20, writing down why each one was dropped.
- The loader reads every `build/batch<N>.json`. Platform `greenhouse` is now generic too
  (letter = `letters/<id>.txt`, `extra.answers` feed `ghSchemaPass`).
- **Greenhouse embed forms**: companies that redirect job pages to their own site still serve
  `job-boards[.eu].greenhouse.io/embed/job_app?for=<board>&token=<id>`. The schema API is
  `boards-api.greenhouse.io/v1/boards/<board>/jobs/<id>?questions=true`. **`boards-api.eu.greenhouse.io`
  doesn't resolve**, but the plain host serves EU boards. Embed forms often have no cover-letter field.
- **Agents abbreviate option texts.** Always take exact option labels from the API before writing answer
  regexes (Mozilla's "Built, deployed…" was really "I have repeatedly built, deployed, …").
- Teamtailor "Yes/No" questions come in three shapes: radios, `<select>`, or a **plain text input**
  (Capalo's "working permit"). `fillTeamtailor` tries a `<select>` after the label, then `pickInGroup`.
  For text inputs, put the answer in `extra.text`.
- Write question regexes from the literal question text. "experience developing software in Go"
  never matched "How much hands-on experience **do you have** developing software in Go?".
- zsh doesn't word-split `$ids`, so the whole list arrives as one unknown job id. Pipe ids through `xargs` instead.

## 13. Batch-4 lessons (AI Engineer / FDE roles, 2026-12-05)

- Helsinki AI-engineer roles on Ashby, Greenhouse and Teamtailor are nearly exhausted. An exhaustive sweep found
  11 outside the excluded companies. Stronger roles sit on Gem, Workday and SuccessFactors (Renessai, AMD/Silo,
  Salesforce FDE, Stora Enso) and need a different, account-based flow.
- **Teamtailor Locations group** (`candidate[location_ids][]`, radios or checkboxes) is required but
  not flagged as required in the DOM, so the dry-run guard missed it on 5 forms. `fillTeamtailor` now
  always picks Helsinki, then Espoo/Finland/Remote, then the job's `extra.locationFallback` (the user's rule:
  pick the closest city, e.g. Stockholm), and blocks submit if nothing matches.
- **False "validation" on Teamtailor**: static "Required" hint spans match the error selector for a
  moment after Submit. Three forms (Aurora Live, Truvio, N.Rich) were reported as failed but had
  gone through. `submitAndWait` now needs errors to persist over 4 polls, and treats
  "already applied" as its own outcome. Re-running Teamtailor is safe: it refuses duplicates.
- Questions that say "write this yourself" (N.Rich "Your AI setup"): the user wants them answered
  automatically from known facts, not left for them. `extra.manual` still exists for true human-only steps.

## 14. Batch-5 lessons (monitor check, 2026-12-08)

- **Legacy v1 Keenable monitors aren't readable over MCP.** `get_deliveries` returns `not_found` for a v1 monitor id
  and the shared feed stays empty, even after `trigger_monitor`. The results live at
  `GET https://api.keenable.ai/v1/monitors/<id>/results` (header `X-API-Key`). Reading the key from the MCP config
  was blocked by the permission classifier: the agent must not pull keys out of config files.
  **Pipeline:** `KEENABLE_API_KEY=… node scripts/monitor-results.mjs` (the user keeps the key in their own shell
  environment). It prints results new since the last run, marks `DUPE(<company>)` from the application log, and saves
  `build/monitor-<id>.json`. Then check each NEW one: location (Helsinki/Finland or remote-EU), still open on the
  employer's own page, platform (skip Workday/SuccessFactors/IBM-style login portals), one role per company.
  A v2 copy (`mon_ae1291c83f8745cf`, reader `jobapps`) was also created, but it delivered nothing in its first
  ~15 minutes, so don't rely on it.
- **Aiven moved off Greenhouse** (board `aiven36` now 404s). Openings are listed in JSON-LD on
  `https://aiven.io/careers/job` (links to `careers.aiven.io/openings/<id>`); the form is their own JS app at
  `…/openings/<id>#apply`. `apply.mjs` platform `aiven` handles it: Yes/No pills are radios with ids
  `q-<slug>-yes` / `-no`; file inputs take PDF/DOCX only, so the letter is rendered to PDF; consent checkbox is
  inside its `label`. Check each role's country: Aiven's "Forward Deployed Engineer, AI" is UK-based.
- **Teamtailor gating question**: Sofigate disables every field (`cursor-not-allowed` wrapper, "element is not
  enabled") until "Do you currently have a valid work permit in Finland?" is answered. Batch `extra.prePicks`
  answers such questions before the name fields.
- A regex for "closed" on a raw Teamtailor page matches the privacy-policy text. Look for the posting's own notice.


## 15. Batch-6 lessons (monitor check, Workable, 2026-12-14)

- **The v2 monitor `mon_ae1291c83f8745cf` now delivers over MCP** (`get_deliveries` with `reader: "jobapps"`). Use
  `peek: true` to look, then read without `peek` once the results are handled so the reader advances. The legacy v1
  monitor still needs `KEENABLE_API_KEY` in the user's shell for `scripts/monitor-results.mjs`.
- Triage of its first results: Accenture and Notify (the same Accenture posting mirrored), Nordea (graduate level, and
  Nordea is skipped anyway), SAP FDE (SmartRecruiters; the public API
  `api.smartrecruiters.com/v1/companies/<co>/postings/<id>` gives the real location: London, so skipped). Applied: M-Files.
- **Workable** (`apply.workable.com/<co>/j/<id>/apply/`) is now platform `workable` in `apply.mjs` (`fillWorkable`):
  - Fixed ids `#firstname`, `#lastname`, `#email`, `#input_phone`, `#address`, `#cover_letter`; resume is
    `input[type=file][data-ui=resume]`. Decline the cookie dialog first (`[data-ui=cookie-consent-decline]`); it blocks clicks.
  - Typing the phone with its `+49` prefix switches the dial-code picker; the script checks the picker afterwards.
    The headed live run then reported the phone as EMPTY REQUIRED although the headless dry run filled it, so the
    phone handling is not reliable yet. Verify it in the visible window before trusting a Workable run.
  - Address is pre-filled from IP geolocation ("Vantaa, Finland"). Clear it and type "Helsinki, Uusimaa, Finland".
  - Text questions: `QA_<n>` labelled by `#QA_<n>_label`. Radio questions: `fieldset[role=radiogroup]` with
    `aria-labelledby` → question label; options are `div[role=radio]` whose text is in the `radio_label_<id>` element
    named in its `aria-labelledby` (a sibling for long options, a child for YES/NO). Labels also contain hidden
    "SVGs not supported by this browser." text, so match the `radio_label_` text, never the whole label.
    Selection is confirmed with `aria-checked="true"`.
  - Workable forms ask self-rating Yes/No questions (independently built production software? LLM apps in production?).
    Answers are in `logs/particulars.md`.
- **Log status convention** (user request): `⚪ Applied <date>` (neutral), `🔴 Rejected <date>` (from emails in
  `build/emails/nos/`), `🟠 Closed <date>` (role withdrawn). `appendLog` writes the ⚪ form.

## 16. Batch-7 lessons (own-pipeline discovery, 2026-12-14)

- **Discovery that worked better than the monitor** (user's verdict: the monitor brings many bad leads): (1) `scan-ats-boards.sh`
  over ~150 Greenhouse/Ashby/Lever slugs of Helsinki and remote-EU AI companies, filtered by AI title terms;
  (2) `search_web_pages` restricted with `site: teamtailor.com` (Finnish companies mostly use Teamtailor, which has no
  listing API); (3) one remote-EU search, then find the employer's own ATS posting via the public APIs
  (`api.ashbyhq.com/posting-api/job-board/<org>` includes `secondaryLocations`, `isRemote` and `descriptionPlain`).
  Helsinki-only AI roles are nearly used up. Most new fits are remote-Europe roles.
- Fetch summaries misjudge time zones: Finland is CET+1, inside "CET±2" windows (one summary wrongly excluded JUPUS).
- Blockers found on the employer page, not the aggregator: Flyps (Polish C2), MAIA (must live in Germany), Volue
  (C#/.NET), Evli via Talented (fluent Finnish), Nextlane (legacy COBOL/Delphi), Supercell (Ashby `/application` 404).
- **Read the dry-run screenshots, again.** Two problems were invisible in the "ok" log: Paysend's required CV-retention
  consent (worded "keep your CV on file…", no "privacy"; the Teamtailor consent regex now also matches
  `keep your (CV|data)|data protection`) and Pennylane's right-to-work note listing its employing countries (no Finland).
- The user is a **German citizen** (see `logs/particulars.md`). That answers "right to work in <EU country>" questions,
  and the resume header now says so.
- Ashby forms that label the name field "Your name" need `extra.text` `["^Your name", "David Rosson"]`; the generic
  mapping only knows "Name"/"Full name".
