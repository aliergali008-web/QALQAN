import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useT } from '../lib/i18n'
import { apiPostForm, ApiError } from '../lib/api'
import type { AudioCheckResponse } from '../lib/types'
import BigButton from '../components/BigButton'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import VerdictAlert from '../components/VerdictAlert'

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
    <div className="relative flex flex-1 flex-col px-5 py-6">
      <h1 className="text-2xl font-extrabold text-[#0F2A5F]">{t('page_audio_title')}</h1>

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
        className="mt-5 flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#0F2A5F]/25 bg-white px-4 text-center active:scale-[0.99]"
      >
        <span className="text-4xl" aria-hidden="true">
          🎙️
        </span>
        <span className="text-lg font-bold text-[#0F2A5F]">{t('audio_pick_button')}</span>
        {file && <span className="text-base text-[#0F2A5F]/70">{file.name}</span>}
      </button>

      <div className="mt-5">
        <BigButton onClick={handleCheck} disabled={loading || !file}>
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
