# Repository instructions

Follow all applicable rules in `agents/`, especially `agents/job-applications.md` and `agents/recaptcha-and-human-verification.md`. Read the relevant agent guidance before starting that kind of work, along with any workflow references it names.

## Job applications

- Use the established application workflow and standing authorization documented in `agents/job-applications.md`. This covers entering known application details, uploading the current resume PDF, and submitting eligible applications; do not ask again for permission already given. Tailoring and rebuilding a PDF for a particular application is optional, not an automatic step.
- Verify the live posting and check `logs/applied/applications.md` for duplicates. Then run the headless dry run and review its results and screenshot before opening the visible application.
- The main goal is to fill in application answers. A dry run passes when there are no technical blockers, required fields are filled, and the form can be submitted; optional fields may remain empty.
- After a passing dry run, open the visible application, fill the form, and submit. Treat an answer as acceptable unless it is obviously contradictory to known facts. The task is complete only after submission is confirmed or a documented human-only step or concrete blocker prevents it.
- Keep the application tab open when a human step is required. Close it after submission is completely confirmed. If the user closes it, that is fine.
- Apply to at most one role per company within any two-week period; check recent application history before applying again.
- Resume tailoring and rebuilding are future improvements. For now, upload the current root `David_Rosson_Resume.pdf`.
- Applications always use the root `David_Rosson_Resume.pdf`. Do not substitute PDFs from `build/` or another path.
