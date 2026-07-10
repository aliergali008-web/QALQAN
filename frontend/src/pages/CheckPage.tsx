import { useState } from 'react'
import { useT } from '../lib/i18n'
import { apiPost, ApiError } from '../lib/api'
import type { ClassificationResult } from '../lib/types'
import BigButton from '../components/BigButton'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import VerdictAlert from '../components/VerdictAlert'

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
    <div className="relative flex flex-1 flex-col px-5 py-6">
      <h1 className="text-2xl font-extrabold text-[#0F2A5F]">{t('page_check_title')}</h1>

      {error && (
        <div className="mt-4">
          <ErrorBanner error={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div className="relative mt-5">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('check_textarea_placeholder')}
          className="min-h-[180px] w-full rounded-2xl border-2 border-[#0F2A5F]/15 bg-white p-4 pr-24 text-xl text-[#0F2A5F] outline-none focus:border-[#0F2A5F] focus:ring-4 focus:ring-[#0F2A5F]/20"
        />
        <button
          type="button"
          onClick={handlePaste}
          className="absolute top-3 right-3 min-h-[56px] min-w-[64px] rounded-xl bg-[#0F2A5F]/10 px-3 text-base font-bold text-[#0F2A5F] active:scale-95"
        >
          {t('check_paste_button')}
        </button>
      </div>

      <div className="mt-5">
        <BigButton onClick={handleCheck} disabled={loading || text.trim().length === 0}>
          {t('check_submit_button')}
        </BigButton>
      </div>

      {loading && <Spinner label={t('check_loading_label')} />}

      {result && <VerdictAlert result={result} onClose={() => setResult(null)} />}
    </div>
  )
}
