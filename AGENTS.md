# Repository instructions

Follow all applicable rules in `agents/`, especially `agents/job-applications.md` and `agents/recaptcha-and-human-verification.md`. Read the relevant agent guidance before starting that kind of work, along with any workflow references it names.

## Job applications

- When instructed to apply, proceed through the application workflow without pausing for confirmation or sending interim status reports. Complete every step through confirmed submission. If a platform or browser-control tool is unavailable, fix or extend the workflow and use another available browser automation method (including the repo's Playwright/Chrome workflow); do not stop merely because a preferred tool is missing. If a platform is unsupported, extend or fix the application script and workflow so it can handle the form. If a role cannot proceed for another reason, move on to another eligible live role; when the user requests a number (for example, four), keep finding and applying to eligible roles until that number of applications is confirmed submitted. Do not count prepared, filled, pending-email, or blocked applications toward the requested number. Preserve work and report only a genuine human-only blocker or concrete system limitation after exhausting available alternatives; never present partial preparation as a completed application.
- Use the established application workflow and standing authorization documented in `agents/job-applications.md`. This covers entering known application details, uploading the current resume PDF, and submitting eligible applications; do not ask again for permission already given. Tailoring and rebuilding a PDF for a particular application is optional, not an automatic step.
- Verify the live posting and check `logs/applied/applications.md` for duplicates. Then run the headless dry run and review its results and screenshot before opening the visible application.
- The main goal is to fill in application answers. A dry run passes when there are no technical blockers, required fields are filled, and the form can be submitted; optional fields may remain empty.
- After a passing dry run, open the visible application, fill the form, and submit. Treat an answer as acceptable unless it is obviously contradictory to known facts. The task is complete only after submission is confirmed or a documented human-only step or concrete blocker prevents it.
- Keep the application tab open when a human step is required. Close it after submission is completely confirmed. If the user closes it, that is fine.
- Apply to at most one role per company within any two-week period; check recent application history before applying again.
- After each application is submitted or requires email confirmation, record it immediately in `logs/applied/applications.md` with the correct status and role details.
- Resume tailoring and rebuilding are future improvements. For now, upload the current root `David_Rosson_Resume.pdf`.
- Applications always use the root `David_Rosson_Resume.pdf`. Do not substitute PDFs from `build/` or another path.
