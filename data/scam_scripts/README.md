# Нақты алаяқтық скрипттері / Реальные скрипты мошенников

Drop real scam scripts, SMS texts, or call transcripts here as plain `.txt` files
(UTF-8). The classifier automatically loads them as few-shot examples at backend
startup — **real scripts are the moat**, so replace/extend the seed files with
material you collect.

Format:
- One scheme per file, any filename ending in `.txt`.
- Optional first line: `#verdict: scam` | `#verdict: safe` | `#verdict: suspicious`
  (defaults to `scam`). Mark real *legitimate* messages `#verdict: safe` — they
  teach the classifier what NOT to flag.
- Files are truncated to ~800 characters; the first 12 files (alphabetical) are used.
- Restart the backend after adding files (`make dev`).

The `seed_*.txt` files are researched reconstructions of documented Kazakhstan
schemes — good enough to start, but real collected scripts are better.
