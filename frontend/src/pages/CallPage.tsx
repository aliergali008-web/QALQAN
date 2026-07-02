import { useEffect, useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import { useApp } from '../context/AppContext'
import { apiPost, apiPostForm, ApiError } from '../lib/api'
import type { CallStartResponse, CallTurnResponse, ClassificationResult, Verdict } from '../lib/types'
import { speak, cancel as cancelSpeech } from '../lib/tts'
import { createRecorder } from '../lib/recorder'
import BigButton from '../components/BigButton'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import VerdictAlert from '../components/VerdictAlert'
import IncomingCallScreen from '../components/IncomingCallScreen'
import CallTranscript from '../components/CallTranscript'
import type { CallMessage } from '../components/CallTranscript'
import PushToTalkButton from '../components/PushToTalkButton'

type CallStage = 'idle' | 'ringing' | 'active' | 'ended'
type StatusKey = 'listening' | 'agent_replying' | null

/**
 * Plays a caller-turn audio clip and resolves `true` only if it actually
 * played to completion. The demo scammer mp3s may not exist on disk yet, so
 * a 404/network failure (the 'error' event, or a rejected play() promise)
 * resolves `false` — the caller tells the caller to fall back to TTS instead
 * of silently doing nothing.
 */
function playCallerAudio(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      resolve(ok)
    }
    try {
      const audio = new Audio(url)
      audio.addEventListener('ended', () => finish(true))
      audio.addEventListener('error', () => finish(false))
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finish(false))
      }
    } catch {
      finish(false)
    }
  })
}

export default function CallPage() {
  const t = useT()
  const { lang } = useApp()

  const [stage, setStage] = useState<CallStage>('idle')
  const [session, setSession] = useState<CallStartResponse | null>(null)
  const [messages, setMessages] = useState<CallMessage[]>([])
  const [verdictSoFar, setVerdictSoFar] = useState<Verdict | null>(null)
  const [result, setResult] = useState<ClassificationResult | null>(null)
  const [status, setStatus] = useState<StatusKey>(null)
  const [busy, setBusy] = useState(false)
  const [startLoading, setStartLoading] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  const busyRef = useRef(false)
  const mountedRef = useRef(true)
  const genRef = useRef(0)
  const recorderRef = useRef(createRecorder())

  // Guards every async continuation: `gen` must still match the current
  // generation (no reset/new-call/unmount happened while we were awaiting)
  // before a stale response is allowed to touch state.
  const isStale = (gen: number) => !mountedRef.current || gen !== genRef.current

  useEffect(() => {
    mountedRef.current = true
    const recorder = recorderRef.current
    return () => {
      mountedRef.current = false
      genRef.current += 1
      cancelSpeech()
      void recorder.stop()
    }
  }, [])

  const resetToIdle = () => {
    genRef.current += 1
    cancelSpeech()
    busyRef.current = false
    setStage('idle')
    setSession(null)
    setMessages([])
    setVerdictSoFar(null)
    setResult(null)
    setStatus(null)
    setBusy(false)
  }

  const handleStart = async () => {
    if (startLoading) return
    setStartLoading(true)
    setError(null)
    try {
      const res = await apiPost<CallStartResponse>('/api/call/start')
      genRef.current += 1
      if (!mountedRef.current) return
      setSession(res)
      setMessages([])
      setResult(null)
      setVerdictSoFar(null)
      setStage('ringing')
    } catch (e) {
      if (mountedRef.current) {
        setError(e instanceof ApiError ? e : new ApiError(0, 'network_error'))
      }
    } finally {
      if (mountedRef.current) setStartLoading(false)
    }
  }

  const handleAnswer = async () => {
    if (!session) return
    const gen = genRef.current
    setStage('active')
    const greeting = lang === 'kk' ? session.greeting_kk : session.greeting_ru
    setMessages((prev) => [...prev, { speaker: 'agent', text: greeting }])
    setStatus('agent_replying')
    await speak(greeting, { lang: lang === 'kk' ? 'kk-KZ' : 'ru-RU' })
    if (isStale(gen)) return
    setStatus(null)
  }

  const handlePressStart = () => {
    if (busyRef.current) return
    void recorderRef.current.start()
  }

  const handlePressEnd = async () => {
    if (busyRef.current || !session) return
    busyRef.current = true
    setBusy(true)
    const gen = genRef.current
    setStatus('listening')

    try {
      const blob = await recorderRef.current.stop()
      if (isStale(gen)) return

      const formData = new FormData()
      formData.append('session_id', session.session_id)
      if (blob) formData.append('audio', blob, 'turn.webm')

      let turn: CallTurnResponse
      try {
        turn = await apiPostForm<CallTurnResponse>('/api/call/turn', formData)
      } catch (e) {
        if (!isStale(gen)) {
          setError(e instanceof ApiError ? e : new ApiError(0, 'network_error'))
          setStatus(null)
        }
        return
      }
      if (isStale(gen)) return

      setMessages((prev) => [...prev, { speaker: 'caller', text: turn.caller_text }])
      setVerdictSoFar(turn.verdict_so_far)

      const played = turn.caller_audio ? await playCallerAudio(turn.caller_audio) : false
      if (isStale(gen)) return
      if (!played) {
        await speak(turn.caller_text, { pitch: 0.6, rate: 0.95 })
        if (isStale(gen)) return
      }

      const replyText = lang === 'kk' && turn.agent_reply_kk ? turn.agent_reply_kk : turn.agent_reply
      setMessages((prev) => [...prev, { speaker: 'agent', text: replyText }])
      setStatus('agent_replying')
      await speak(replyText, { lang: lang === 'kk' ? 'kk-KZ' : 'ru-RU' })
      if (isStale(gen)) return
      setStatus(null)

      if (turn.end_call) {
        setResult(turn.result)
        setStage('ended')
      }
    } finally {
      if (!isStale(gen)) {
        busyRef.current = false
        setBusy(false)
      }
    }
  }

  const handleEndCall = () => resetToIdle()
  const handleCloseAlert = () => resetToIdle()

  const callerTranscript = messages
    .filter((m) => m.speaker === 'caller')
    .map((m) => m.text)
    .join('\n')

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      {stage === 'idle' && (
        <div className="flex flex-1 flex-col px-5 py-6">
          <h1 className="text-2xl font-extrabold text-[#0F2A5F]">{t('page_call_title')}</h1>

          {error && (
            <div className="mt-4">
              <ErrorBanner error={error} onDismiss={() => setError(null)} />
            </div>
          )}

          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <span className="text-6xl" aria-hidden="true">
              📞
            </span>
            <p className="text-xl text-[#0F2A5F]/70">{t('call_explainer')}</p>
          </div>

          <div className="shrink-0">
            <BigButton onClick={handleStart} disabled={startLoading}>
              {t('call_start_button')}
            </BigButton>
            {startLoading && <Spinner />}
          </div>
        </div>
      )}

      {stage === 'ringing' && <IncomingCallScreen onAnswer={handleAnswer} />}

      {stage === 'active' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-5 py-6">
          <div className="flex shrink-0 items-center justify-between gap-2">
            <h1 className="text-2xl font-extrabold text-[#0F2A5F]">{t('page_call_title')}</h1>
            {verdictSoFar === 'suspicious' && (
              <span
                data-testid="call-verdict-chip"
                className="shrink-0 rounded-full bg-[#E8A13D]/15 px-3 py-1 text-sm font-bold text-[#E8A13D]"
              >
                {t('call_chip_suspicious')}
              </span>
            )}
            {verdictSoFar === 'safe' && (
              <span
                data-testid="call-verdict-chip"
                className="shrink-0 rounded-full bg-[#1E8E5A]/15 px-3 py-1 text-sm font-bold text-[#1E8E5A]"
              >
                {t('call_chip_safe')}
              </span>
            )}
          </div>

          {error && (
            <div className="mt-3 shrink-0">
              <ErrorBanner error={error} onDismiss={() => setError(null)} />
            </div>
          )}

          <CallTranscript messages={messages} />

          <div className="shrink-0 pt-2">
            {status && (
              <p
                data-testid="call-status"
                className="mb-2 text-center text-base font-semibold text-[#0F2A5F]/60"
              >
                {t(status === 'listening' ? 'call_status_listening' : 'call_status_agent_replying')}
              </p>
            )}
            <PushToTalkButton
              onPressStart={handlePressStart}
              onPressEnd={handlePressEnd}
              disabled={busy}
            />
            <button
              type="button"
              onClick={handleEndCall}
              className="mt-3 min-h-[48px] w-full rounded-xl bg-[#0F2A5F]/10 text-base font-bold text-[#0F2A5F]/70 active:scale-[0.98]"
            >
              {t('call_end_button')}
            </button>
          </div>
        </div>
      )}

      {stage === 'ended' && !result && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-6 text-center">
          <span className="text-5xl" aria-hidden="true">
            🛡️
          </span>
          <p className="text-xl font-bold text-[#0F2A5F]/60">{t('call_ended_label')}</p>
          <BigButton onClick={resetToIdle}>{t('verdict_close_button')}</BigButton>
        </div>
      )}

      {stage === 'ended' && result && (
        <VerdictAlert result={result} transcript={callerTranscript} onClose={handleCloseAlert} />
      )}
    </div>
  )
}
