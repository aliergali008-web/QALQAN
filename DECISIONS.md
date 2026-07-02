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
