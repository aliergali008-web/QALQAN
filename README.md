# Қалқан / Qalqan

**Отбасылық алаяқтықтан қорғау қалқаны / Семейный щит от мошенников.**
"A digital grandchild that answers the phone for your grandma."

Three layers of protection for elderly Kazakh/Russian-speaking users:

1. **Тексеру / Проверка** — paste any suspicious SMS/WhatsApp message or URL,
   get an instant verdict (scam / suspicious / safe) with a plain-language
   explanation in Kazakh and Russian.
2. **Аудио** — upload a call recording; it is transcribed and classified, with
   the dangerous phrases highlighted.
3. **Қоңырау / Звонок** — an AI answering agent screens unknown calls before
   they reach grandma, probes the caller, and hangs up (with a family alert)
   when it detects a scam script. Telephony is simulated; the AI conversation
   is real.

Plus a **family dashboard**: guardians get an instant notification whenever a
protected family member is targeted.

## Quickstart

Requirements: Python 3.11+, Node 20+.

```bash
make install        # pip + npm dependencies
cp .env.example .env   # add ANTHROPIC_API_KEY and OPENAI_API_KEY for live mode
make dev            # backend :8000 + frontend :5175
```

Open http://127.0.0.1:5175. Without API keys the app still fully works in
**demo mode** (Ctrl+Shift+D): prepared examples and the scripted call run
offline. See `DEMO.md` for the stage runbook.

- `make test` — backend pytest suite
- `make e2e` — Playwright end-to-end suite (demo mode, no keys needed)

## Layout

- `backend/` — FastAPI + SQLite; classifier pipeline (demo cache → Anthropic →
  offline heuristic), Whisper transcription, call-agent sessions
- `frontend/` — React + Vite + Tailwind, phone-frame single-page app, kk/ru
- `data/scam_scripts/` — real scam scripts used as few-shot examples (drop
  yours in — see its README)
- `data/demo_cache/` — prepared demo results + scripted call exchange
- `data/demo_audio/` — demo recordings (see RECORD_ME_script.txt)
- `DEMO.md` — run instructions, 90-second demo script, failure playbook
- `DECISIONS.md` — deliberate simplifications and why
