/**
 * Thin wrapper over window.speechSynthesis for the F3 call agent voice.
 *
 * CRITICAL: the e2e test stub replaces window.speechSynthesis with a minimal
 * object exposing only {speak, cancel, getVoices, addEventListener,
 * removeEventListener} and fires `utterance.onend` ~30ms after `speak()` is
 * called. This module therefore MUST resolve via `utterance.onend` (never
 * the 'end' event on speechSynthesis itself) and MUST NOT read any other
 * speechSynthesis member (speaking, pending, onvoiceschanged, ...).
 *
 * TTS is a nice-to-have, never a blocker: if speechSynthesis is unavailable,
 * `speak()` throws synchronously, or the utterance never fires onend/onerror
 * (a hung engine), this always resolves so the call flow can proceed.
 *
 * At most one utterance is ever "in flight" from this module's point of
 * view. Some engines (and the fast-path e2e stub) don't reliably fire
 * onend for a SECOND overlapping speak() while a prior one is still
 * pending — found during the F5 audit as a real repro: an elder tapping
 * push-to-talk again right after the agent's greeting starts left the
 * button permanently disabled because the earlier speak() promise never
 * settled. A new speak() call now force-resolves any still-pending
 * previous call first, so a caller can never hang waiting on a superseded
 * utterance.
 */

export interface SpeakOptions {
  lang?: string
  pitch?: number
  rate?: number
}

const MIN_TIMEOUT_MS = 4000
const MAX_TIMEOUT_MS = 15000
const MS_PER_CHAR = 60

function safetyTimeoutMs(textLength: number): number {
  return Math.min(MAX_TIMEOUT_MS, Math.max(MIN_TIMEOUT_MS, textLength * MS_PER_CHAR))
}

function getSynth(): SpeechSynthesis | undefined {
  if (typeof window === 'undefined') return undefined
  return window.speechSynthesis
}

// The finish() callback of whichever speak() call is currently pending, if
// any. Superseding or cancelling always resolves it immediately.
let activeFinish: (() => void) | null = null

export function speak(text: string, opts?: SpeakOptions): Promise<void> {
  return new Promise((resolve) => {
    const synth = getSynth()
    if (!synth || typeof synth.speak !== 'function') {
      resolve()
      return
    }

    if (activeFinish) {
      const previousFinish = activeFinish
      activeFinish = null
      // Actually stop the engine, not just our bookkeeping — speak() queues
      // on real engines, so without cancel() the new utterance would sit
      // behind the superseded one's full (possibly many-second) playback.
      try {
        synth.cancel()
      } catch {
        // ignore — best-effort
      }
      previousFinish()
    }

    let settled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const finish = () => {
      if (settled) return
      settled = true
      if (timer !== undefined) clearTimeout(timer)
      if (activeFinish === finish) activeFinish = null
      resolve()
    }
    activeFinish = finish

    try {
      const utterance = new SpeechSynthesisUtterance(text)
      if (opts?.lang) utterance.lang = opts.lang
      if (opts?.pitch !== undefined) utterance.pitch = opts.pitch
      if (opts?.rate !== undefined) utterance.rate = opts.rate
      utterance.onend = finish
      utterance.onerror = finish
      timer = setTimeout(finish, safetyTimeoutMs(text.length))
      synth.speak(utterance)
    } catch {
      // speak() threw (unsupported engine, invalid state, ...) — never block.
      finish()
    }
  })
}

export function cancel(): void {
  try {
    getSynth()?.cancel()
  } catch {
    // TTS-dead must never crash the flow.
  }
  if (activeFinish) {
    const previousFinish = activeFinish
    activeFinish = null
    previousFinish()
  }
}
