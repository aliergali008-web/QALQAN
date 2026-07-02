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

export function speak(text: string, opts?: SpeakOptions): Promise<void> {
  return new Promise((resolve) => {
    const synth = getSynth()
    if (!synth || typeof synth.speak !== 'function') {
      resolve()
      return
    }

    let settled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const finish = () => {
      if (settled) return
      settled = true
      if (timer !== undefined) clearTimeout(timer)
      resolve()
    }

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
}
