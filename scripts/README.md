# Job-application scripts

Helpers for finding roles and submitting applications with a human in the loop.
See `../agents/job-applications.md` (playbook) and `../agents/recaptcha-and-human-verification.md`.

Setup: `cd scripts && npm install` (playwright-core drives the installed Google Chrome; no browser download).
Generated files (PDFs, letters, Chrome profiles, screenshots, results) go to `$JOBAPP_DIR` (default: the repo's `build/`, which is git-ignored).

| Script | Purpose |
|---|---|
| `scan-ats-boards.sh "<loc regex>" gh:<board> ashby:<org> lever:<co> …` | List open engineer/developer roles at a location from public Greenhouse, Ashby and Lever APIs, newest first |
| `tailor-resume.sh <out-dir> [edits.py]` | Copy `src/resume.tex`, apply edits, build with XeLaTeX, enforce **one page**, write `David_Rosson_Resume.pdf` |
| `inspect-forms.mjs jobs.json [fields.json]` | Load each application form headlessly; print label / type / required for every field (`jobs.json` = `[{id, url}]`) |
| `monitor-results.mjs [monitorId] [--all]` | Read a Keenable monitor's results over REST (needed for legacy v1 monitors; default `mon_4b33d907e8e64d9e89e5d845`), mark companies already in the application log as `DUPE`, print only results new since the last run. Needs `KEENABLE_API_KEY` in the environment |
| `apply.mjs [--dry] [--headless] [jobId …]` | Fill forms (Greenhouse, Ashby, Teamtailor, Lever) in a visible Chrome window. Live mode clicks Submit and waits up to 10 minutes for the human to clear reCAPTCHA or emailed codes. Results go to `$JOBAPP_DIR/results.json`; each confirmed success adds a row to `../logs/applied/applications.md` |

`apply.mjs` notes:
- Per-job configs live in the `JOBS` object (examples of every quirk seen so far). Generic Ashby and Teamtailor jobs can be listed in `$JOBAPP_DIR/batch2.json` (`[{id, company, title, platform, apply_url, quirks, extra}]`), with letters in `$JOBAPP_DIR/letters/<id>.txt` (ids already include `b2-`). `extra.answers` (`[[titleRegex, value]]`; value is `true`/`false`, a string, `"re:<regex>"` for an option, or an array of regexes for multi-selects) feeds the Ashby schema pass.
- Generic Greenhouse jobs also accept `extra.noCoverLetter: true` when the form has no cover-letter upload field; otherwise add `build/letters/<id>.txt` for the optional upload.
- Ashby forms also get a schema pass: the form schema is fetched from Ashby's public GraphQL API, any still-empty required field is answered by type (from `ASHBY_DEFAULTS`, i.e. `../logs/particulars.md`), and every required field is verified.
- `JOBAPP_RESULTS=<file>` writes results elsewhere, so a dry run doesn't race a live run's `results.json`.
- Status `submitted-pending-email` means the user must click a confirmation link sent by email (Teamtailor).
- Always run `--dry --headless` first and read `$JOBAPP_DIR/shots/<id>-filled.png`. The script refuses to submit when any required field is still empty.
- Jobs already marked `submitted` in `results.json` are skipped. Personal answers are in the `ME` object; never add facts the user hasn't confirmed.
- In Codex, dry runs are headless and invisible. Run live `apply.mjs` without `--headless` in approved unsandboxed execution: Chrome may abort with a Crashpad permission error in the default sandbox. The headed run opens its own Chrome profile/window, so do not open a second blank copy of the same job in the default Chrome profile. See `../agents/job-applications.md` for the live-window behavior.
