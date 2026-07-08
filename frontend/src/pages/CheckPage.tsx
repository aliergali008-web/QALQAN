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
    <div className="relative flex flex-1 flex-col px-5 pt-5 pb-4">
      <div className="text-center">
        <h1 className="text-[28px] font-extrabold tracking-tight text-white text-shadow-soft">
          {t('page_check_title')}
        </h1>
        <p className="mt-2 px-4 text-sm font-medium leading-relaxed text-white/58 text-shadow-soft">
          {t('app_tagline')}
        </p>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorBanner error={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div className="glass-panel relative mt-5 rounded-[32px] p-5">
        <span className="absolute top-5 right-5 h-2 w-2 rounded-full bg-blue-300/70 shadow-[0_0_14px_rgba(147,197,253,0.9)]" />
        <div className="glass-panel-soft relative flex min-h-[214px] flex-col rounded-3xl p-5">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('check_textarea_placeholder')}
            className="hide-scrollbar min-h-[152px] w-full flex-1 resize-none border-none bg-transparent p-0 pr-2 text-base font-semibold leading-relaxed text-white placeholder:text-white/34 outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={handlePaste}
            className="liquid-button absolute right-4 bottom-4 flex min-h-10 items-center gap-2 rounded-xl px-3 text-xs font-bold active:scale-95"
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
          className="flex items-center justify-center gap-3"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--qalqan-green)]/50 bg-[var(--qalqan-green)]/15 text-[var(--qalqan-green)]">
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
