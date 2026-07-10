import { useState } from 'react'
import { useT } from '../lib/i18n'
import { apiPost, ApiError } from '../lib/api'
import type { ClassificationResult } from '../lib/types'
import BigButton from '../components/BigButton'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import VerdictAlert from '../components/VerdictAlert'
import { CheckCircleIcon, PasteIcon } from '../components/Icons'

export default function CheckPage() {
  const t = useT()
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ClassificationResult | null>(null)
  const [error, setError] = useState<ApiError | null>(null)

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText()
      if (clip) setText(clip)
    } catch {
      // clipboard permission denied or unsupported — elders shouldn't see an
      // error for this, they can still long-press to paste manually.
    }
  }

  const handleCheck = async () => {
    const trimmed = text.trim()
    if (!trimmed || loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await apiPost<ClassificationResult>('/api/check/text', { text: trimmed })
      setResult(res)
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, 'network_error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="scan-screen relative flex flex-1 flex-col px-5 pt-5 pb-4">
      <div className="scan-geometry" aria-hidden="true">
        <span className="scan-geometry-ring scan-geometry-ring-large" />
        <span className="scan-geometry-ring scan-geometry-ring-small" />
        <span className="scan-geometry-line scan-geometry-line-one" />
        <span className="scan-geometry-line scan-geometry-line-two" />
      </div>
      <div className="scan-hero-copy text-center">
        <h1 className="scan-hero-title">
          {t('page_check_title')}
        </h1>
        <p className="scan-hero-subtitle">
          {t('app_tagline')}
        </p>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner error={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div className="scan-input-shell">
        <span className="scan-input-led" />
        <div className="scan-input-card">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('check_textarea_placeholder')}
            className="scan-textarea hide-scrollbar"
          />
          <button
            type="button"
            onClick={handlePaste}
            className="scan-paste-button"
          >
            <PasteIcon className="h-4 w-4" />
            {t('check_paste_button')}
          </button>
        </div>
      </div>

      <div className="mt-auto pt-5">
        <BigButton
          onClick={handleCheck}
          disabled={loading || text.trim().length === 0}
          className="scan-primary-button flex items-center justify-center gap-3"
        >
          <span className="scan-button-icon">
            <CheckCircleIcon className="h-4 w-4" />
          </span>
          {t('check_submit_button')}
        </BigButton>
      </div>

      {loading && <Spinner label={t('check_loading_label')} />}

      {result && <VerdictAlert result={result} onClose={() => setResult(null)} />}
    </div>
  )
}
