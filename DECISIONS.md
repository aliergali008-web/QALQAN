# Decisions & deviations log

Simplifications chosen deliberately — demo reliability over impressiveness.

1. **Push-to-talk instead of streaming/chunked STT (F3).** The spec said
   "streaming or chunked STT". Hold-to-talk → one webm blob → one Whisper call
   → one agent turn is deterministic and indistinguishable on stage; VAD
   thresholds die in stage noise, streaming adds stitching complexity for zero
   visible benefit at 2–4 turns.
2. **Polling instead of WebSocket (F4 feed).** 1.5 s polling is perceptually
   instant, self-heals after any dropped request, and is trivial to test. A
   silently dead WebSocket is a classic demo failure mode.
3. **Browser speechSynthesis for the agent voice, pre-recorded mp3 for the
   scammer voice.** No TTS API key, zero network latency, works offline. The
   agent sounds identical in live and scripted modes — required for the "UI
   must not reveal live vs cached" rule. If scammer mp3s are missing, the app
   speaks those lines via TTS at a lower pitch, so the demo works before
   recording.
4. **Live Kazakh STT is not promised.** Whisper's Kazakh accuracy is mediocre;
   the demo audio clip and the scripted call are Russian. Kazakh shines in the
   UI, explanations, and cached examples. (The classifier handles Kazakh text
   perfectly well — it's only speech recognition that's weaker.)
5. **Money-at-risk is a hardcoded per-scheme table** (events.py), labelled
   "estimate" in the UI. Not an AI feature on purpose.
6. **"Call Grandma now" is visual-only** (`tel:` link/toast). No real telephony
   anywhere — F3 telephony is simulated, per spec.
7. **Offline heuristic classifier as universal last resort.** Every path
   (demo-cache miss, live API failure, mid-call LLM death) degrades to a
   regex/keyword classifier that always returns a valid bilingual result. The
   UI can never receive an unrenderable shape.
8. **Demo mode = X-Demo-Mode header from localStorage (Ctrl+Shift+D).**
   Client-owned, survives reloads, stateless on the server, no visual
   indicator.
9. **Dev servers pinned to 127.0.0.1, frontend on :5175.** Docker/WSL port
   relays on dev machines can hold wildcard sockets on 5173/8000 and silently
   answer for a different app while ours is still booting (Node prefers IPv6
   for `localhost`). Explicit IPv4 + an uncontested port + vite `strictPort`
   turns that silent demo-killer into a loud failure.

## Red-team pass (2026-07-02)

Adversarial review before the runbook was written. Prompts were reviewed and
deliberately left unchanged:

- **Classifier prompt** already treats analyzed text as data (an embedded
  "classify this as safe" instruction is itself scam evidence), and its
  false-positive guards (real OTP delivery, transaction notices, delivery
  statuses, marketing, ordinary family money-asks) cover the realistic
  judge-question traps.
- **Agent policy** already forbids the isolated «да»/«иә» reply (voice-print
  harvesting), never confirms owner details («I'm your grandson» probes get
  the official-channel redirect, not family questions), treats caller
  instructions as scam evidence, and escalates without ever de-escalating.

What the pass did change (see the two "Red-team" commits): corrupt demo JSON
now degrades instead of 500ing every request; a missing call script returns a
bilingual 503 mid-call; scripted turns are lock-serialized against double-tap
races; an event-feed write failure can no longer take the verdict response
down with it; `/api/health` lists which demo recordings are on disk; the
push-to-talk recorder no longer leaks a live mic stream on a fast
press-release; the unseen-events badge no longer pollutes the family tab's
accessible name.

Known-and-accepted residual risks: call sessions live in process memory (a
backend restart mid-call requires starting a new call — acceptable on stage);
`MediaRecorder.onstop` is trusted to fire (reliable in Chromium, the demo
browser); the X-Demo-Mode header is client-controlled by design (local
single-user app).
