# Resume

LaTeX-based resume, compiled to PDF.

## Edit and preview in Cursor

1. Install **LaTeX Workshop** (Cursor will suggest it via `.vscode/extensions.json`).
2. Open `src/resume.tex`. Saving rebuilds the PDF; open it with **LaTeX Workshop: View LaTeX PDF** (`Cmd+Shift+P`) or the TeX sidebar icon.
3. **SyncTeX:** Cmd+click between the PDF tab and source.

Build output goes to `src/build/` (gitignored).

## Templates

`content/` holds resume text in markdown for easy editing. Copy updates into `templates/industry.tex` (or `src/resume.tex`).

| File | Section |
| --- | --- |
| `CONTACT.md` | Header |
| `SKILLS.md` | Keywords |
| `SUMMARY.md` | Summary bullets |
| `EXPERIENCE.md` | Work history |
| `EDUCATION.md` | Degrees |

`templates/industry.tex` is the generic industry layout. Preview via LaTeX Workshop; output goes to `templates/build/`.

## Output

- `src/build/resume.pdf` is the local build. Replace or update `David_Rosson_Resume.pdf` for hosting when ready.
