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

## Live demo

**https://qalqan-two.vercel.app**

Deployed keyless (no `ANTHROPIC_API_KEY`/`OPENAI_API_KEY` set on Vercel), so
it always runs in demo mode's cached/offline path — safe to share publicly,
nothing to leak. Two known limitations of this showcase deploy that don't
apply to the real pitch run (see `DEMO.md`, which always runs locally):

- The SQLite DB and in-memory call sessions live in `/tmp` of a serverless
  function instance — they reset on a cold start, so the family feed can
  appear empty again after the deployment has been idle for a while.
- `data/demo_audio/*.mp3` aren't recorded yet (see `RECORD_ME_script.txt`),
  so the F3 call currently speaks via browser TTS everywhere, including here.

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
- `api/index.py`, `vercel.json` — Vercel deployment: serves `frontend/dist`
  as static output and the FastAPI app as a Python serverless function
  (`backend/` and `data/` bundled via `includeFiles`)

## Deploying

```bash
vercel --prod
```

`vercel.json` builds the frontend and wires `/api/*` + `/demo-audio/*` to the
serverless backend. No environment variables are required for demo mode; add
`ANTHROPIC_API_KEY`/`OPENAI_API_KEY` in the Vercel project settings to enable
the live paths on a deployment (not recommended for a public URL).
