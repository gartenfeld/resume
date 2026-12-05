# Agent playbook: finding and submitting job applications

Lessons from an agent session (2026-12-05) that found roles with the Keenable search API,
tailored this LaTeX resume, and submitted applications through ATS forms (Ashby, Greenhouse,
Teamtailor) in a real Chrome window with a human in the loop.

Related: [recaptcha-and-human-verification.md](recaptcha-and-human-verification.md).

Repo context: resume LaTeX source is `src/resume.tex`; Markdown content is in `content/`
(contact details in `content/CONTACT.md`; GitHub handle `gartenfeld` comes from the git remote).

## 1. Ground rules

- **Applications are outward-facing and irreversible.** You can't withdraw a submitted
  application, and duplicates look bad to recruiters. Settle the scope before submitting anything:
  - **One application per company** (user preference). Pick the single best-fit role at each company.
  - Ask for personal facts once, up front, in a single batch: current city, work authorization /
    visa sponsorship, salary expectation, notice period / start date, demographic-survey
    preference, office attendance. Never guess these. Stored answers: see the memory file
    `job-application-profile` (Helsinki-based, EU work rights, decline demographics, leave salary
    blank unless required). Don't infer location from the phone prefix (+49) or employer.
    AskUserQuestion takes at most 4 questions, so group related ones. Save answers to memory.
- **Don't invent claims.** The tailored resume may reorder or reword existing content, but must not
  add skills or experience. Cover letters must not claim things the user didn't confirm
  (e.g. "I'm based in X", "I reviewed this").
- **Don't write artefacts into the repo** except docs like this one. Use `/tmp/jobapp/…` for
  generated PDFs, letters, scripts, screenshots, results.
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
- Weak fits for this profile (React/TS frontend, full stack, data viz, NLP/LLM, platform):
  backend Go/Kotlin/Cassandra roles (e.g. Wolt Senior SWE with its Go/Cassandra quiz), dbt
  analytics-engineer roles, Go/identity-management (IAM) roles, and roles requiring fluent Finnish (Reaktor).
- Self-rating questions (years of experience, IAM depth, ownership level) need the user's honest
  answers. Don't guess optimistically.

## 3. Resume tailoring

- Never edit the repo copy for a single application. Copy `src/resume.tex` to `/tmp/jobapp/<company>/`, edit it there, and build with
  `latexmk -xelatex -outdir=build resume.tex` (it uses fontspec/Arial, so it must be XeLaTeX).
- **Check the page count with `pdfinfo`.** The original is exactly one page; adding one summary
  bullet spilled onto page 2. Merge a new point into an existing bullet instead of adding a line.
- Useful edits: move JD-relevant keywords to the front (Agentic Engineering, LLMs, NLP, Web
  scraping, Data Engineering, Distributed Systems) and mention AI-agent workflows in the summary.

## 4. Form automation (Playwright + the user's Chrome)

Setup: `npm i playwright-core` in `/tmp/jobapp/bot`, then
`chromium.launchPersistentContext('/tmp/jobapp/chrome-profile', { channel: 'chrome', headless: false })`.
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
   `/tmp/jobapp/results.json`, skip anything already `submitted`, and confirm success from the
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
- Some Ashby forms ask for a desired salary (required number), a SUPO security-check country
  history (ICEYE), or a long free-text question (Sievo: describe an agentic workflow). These need
  user input or a carefully truthful answer.

**Teamtailor (`<co>.teamtailor.com` or a custom domain)**
- Success text: "Thanks for applying" (not "Thank you"). An early regex missed it, and the user had
  to report Swarmia's (Ashby) "Thanks for applying to Swarmia!" by hand. Match both.
- Dismiss the cookie banner first. Labels are "First name", "Last name", "Email", "Phone",
  "Upload resume"/"Upload CV", plus a "Cover letter" textarea and a required privacy checkbox
  (sometimes in Finnish: "tietosuojakäytännön").
- The `/applications/new` path works for most; some custom domains render the form differently.
  Inspect before configuring.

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
  - Better: have the script check a **control file** (e.g. `/tmp/jobapp/STOP` or a skip list)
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
  "AI-native workflow" paragraph. The user asked to cite this agent-driven application process as
  the example.
- Some forms take a file (Greenhouse cover letter, Ashby "additional files"), others a textarea.
  Generate `.txt` files in `/tmp/jobapp/letters/` and use them for both.
- Answer free-text screening questions truthfully and specifically. If the honest answer is
  unknown, ask the user rather than inventing one.
