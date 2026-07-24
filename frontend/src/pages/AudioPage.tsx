import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useT } from '../lib/i18n'
import { apiPostForm, ApiError } from '../lib/api'
import type { AudioCheckResponse } from '../lib/types'
import BigButton from '../components/BigButton'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import VerdictAlert from '../components/VerdictAlert'
import { CheckCircleIcon, MicIcon } from '../components/Icons'

export default function AudioPage() {
  const t = useT()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<AudioCheckResponse | null>(null)
  const [error, setError] = useState<ApiError | null>(null)

  const handlePickClick = () => inputRef.current?.click()

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null)
    setError(null)
  }

  const handleCheck = async () => {
    if (!file || loading) return
    setLoading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await apiPostForm<AudioCheckResponse>('/api/check/audio', formData)
      setResponse(res)
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, 'network_error'))
    } finally {
      setLoading(false)
    }
  }

  const handleCloseAlert = () => {
    setResponse(null)
    setFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="relative flex flex-1 flex-col px-5 pt-5 pb-4">
      <div className="text-center">
        <h1 className="text-[28px] font-extrabold tracking-tight text-white text-shadow-soft">
          {t('page_audio_title')}
        </h1>
        <p
          className="mt-2 px-4 text-sm font-medium leading-relaxed text-white/58 text-shadow-soft"
          aria-label={t('audio_pick_button')}
        >
          <span
            className="audio-prompt-visual"
            data-copy={t('audio_pick_button')}
            aria-hidden="true"
          />
        </p>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner error={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={handlePickClick}
        className="glass-panel mt-5 flex min-h-[238px] flex-col items-center justify-center gap-4 rounded-[32px] px-5 text-center transition-transform active:scale-[0.99]"
      >
        <span className="glass-panel-soft flex h-24 w-24 items-center justify-center rounded-full text-white shadow-[0_0_36px_rgba(173,198,255,0.35)]">
          <MicIcon className="h-11 w-11" />
        </span>
        <span className="text-lg font-extrabold tracking-tight text-white text-shadow-soft">
          {t('audio_pick_button')}
        </span>
        <span className="max-w-full truncate rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/60">
          {file ? file.name : 'MP3 / WAV / M4A'}
        </span>
      </button>

      <div className="mt-auto pt-5">
        <BigButton
          onClick={handleCheck}
          disabled={loading || !file}
          className="flex items-center justify-center gap-3"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--qalqan-green)]/50 bg-[var(--qalqan-green)]/15 text-[var(--qalqan-green)]">
            <CheckCircleIcon className="h-4 w-4" />
          </span>
          {t('audio_check_button')}
        </BigButton>
      </div>

      {loading && <Spinner label={t('audio_loading_label')} />}

      {response && (
        <VerdictAlert
          result={response.result}
          transcript={response.transcript}
          onClose={handleCloseAlert}
        />
      )}
    </div>
  )
}
