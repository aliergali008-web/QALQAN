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
import { BotIcon, PhoneIcon, PhoneOffIcon } from '../components/Icons'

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
        <div className="flex flex-1 flex-col px-5 pt-5 pb-4">
          <div className="text-center">
            <h1 className="text-[28px] font-extrabold tracking-tight text-white text-shadow-soft">
              {t('page_call_title')}
            </h1>
            <p className="mt-2 px-3 text-sm font-medium leading-relaxed text-white/58 text-shadow-soft">
              {t('call_explainer')}
            </p>
          </div>

          {error && (
            <div className="mt-4">
              <ErrorBanner error={error} onDismiss={() => setError(null)} />
            </div>
          )}

          <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
            <div className="relative flex h-56 w-56 items-center justify-center">
              <span className="absolute h-56 w-56 rounded-full border border-white/18 shadow-[inset_0_0_30px_rgba(255,255,255,0.18)]" />
              <span className="absolute h-44 w-44 rounded-full border border-white/26" style={{ animation: 'shield-pulse 2.4s ease-in-out infinite' }} />
              <span className="absolute h-32 w-32 rounded-full border border-white/34" />
              <span className="glass-panel-soft relative flex h-24 w-24 items-center justify-center rounded-full text-white shadow-[0_0_42px_rgba(173,198,255,0.42)]">
                <PhoneIcon className="h-11 w-11" />
              </span>
            </div>
            <p className="glass-panel rounded-2xl px-5 py-4 text-base font-semibold leading-snug text-white/75">
              {t('call_explainer')}
            </p>
          </div>

          <div className="shrink-0">
            <BigButton onClick={handleStart} disabled={startLoading} className="flex items-center justify-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qalqan-green)]/50 bg-[var(--qalqan-green)]/15 text-[var(--qalqan-green)]">
                <PhoneIcon className="h-5 w-5" />
              </span>
              {t('call_start_button')}
            </BigButton>
            {startLoading && <Spinner />}
          </div>
        </div>
      )}

      {stage === 'ringing' && <IncomingCallScreen onAnswer={handleAnswer} />}

      {stage === 'active' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-5 pt-4 pb-3">
          <div className="shrink-0 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-white text-shadow-soft">
              {t('call_incoming_caller')}
            </h1>
            <div className="mt-2 flex items-center justify-center gap-2 text-sm font-bold text-white/64">
              <span className="h-2 w-2 rounded-full bg-[var(--qalqan-red)] shadow-[0_0_9px_rgba(255,81,106,0.9)]" />
              {verdictSoFar === 'suspicious' ? t('call_chip_suspicious') : t('page_call_title')}
            </div>
          </div>

          {error && (
            <div className="mt-3 shrink-0">
              <ErrorBanner error={error} onDismiss={() => setError(null)} />
            </div>
          )}

          <div className="relative mx-auto my-3 flex h-40 w-40 shrink-0 items-center justify-center">
            <span className="absolute h-40 w-40 rounded-full border border-white/18 shadow-[inset_0_0_26px_rgba(255,255,255,0.18)]" />
            <span className="absolute h-32 w-32 rounded-full border border-white/28" style={{ animation: 'shield-pulse 2.6s ease-in-out infinite' }} />
            <span className="absolute h-24 w-24 rounded-full border border-white/38" />
            <span className="glass-panel-soft relative flex h-20 w-20 items-center justify-center rounded-full text-white shadow-[0_0_38px_rgba(173,198,255,0.38)]">
              <BotIcon className="h-10 w-10" />
            </span>
          </div>

          {verdictSoFar && (
            <div className="mb-2 flex justify-center">
              <span
                data-testid="call-verdict-chip"
                className={[
                  'rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide',
                  verdictSoFar === 'safe'
                    ? 'bg-[var(--qalqan-green)]/18 text-[var(--qalqan-green)]'
                    : 'bg-[var(--qalqan-amber)]/18 text-[var(--qalqan-amber)]',
                ].join(' ')}
              >
                {t(verdictSoFar === 'safe' ? 'call_chip_safe' : 'call_chip_suspicious')}
              </span>
            </div>
          )}

          <CallTranscript messages={messages} />

          <div className="glass-panel mt-2 shrink-0 rounded-2xl p-3 text-center">
            {status ? (
              <p data-testid="call-status" className="text-sm font-bold text-white/88 text-shadow-soft">
                {t(status === 'listening' ? 'call_status_listening' : 'call_status_agent_replying')}
              </p>
            ) : (
              <p className="text-sm font-bold text-white/72 text-shadow-soft">
                {t('call_status_listening')}
              </p>
            )}
            <p className="mt-0.5 text-xs font-semibold text-white/42">{t('call_status_screening')}</p>
          </div>

          <div className="shrink-0 pt-3">
            <PushToTalkButton
              onPressStart={handlePressStart}
              onPressEnd={handlePressEnd}
              disabled={busy}
            />
            <button
              type="button"
              onClick={handleEndCall}
              className="mx-auto mt-3 flex h-14 w-14 items-center justify-center rounded-full border border-red-200/25 bg-[var(--qalqan-red)]/16 text-[var(--qalqan-red)] shadow-[0_0_24px_rgba(255,81,106,0.2)] transition-transform active:scale-[0.96]"
              aria-label={t('call_end_button')}
            >
              <PhoneOffIcon className="h-7 w-7" />
            </button>
          </div>
        </div>
      )}

      {stage === 'ended' && !result && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-6 text-center">
          <span className="glass-panel-soft flex h-24 w-24 items-center justify-center rounded-full text-white">
            <BotIcon className="h-12 w-12" />
          </span>
          <p className="text-xl font-bold text-white/70">{t('call_ended_label')}</p>
          <BigButton onClick={resetToIdle}>{t('verdict_close_button')}</BigButton>
        </div>
      )}

      {stage === 'ended' && result && (
        <VerdictAlert result={result} transcript={callerTranscript} onClose={handleCloseAlert} />
      )}
    </div>
  )
}
