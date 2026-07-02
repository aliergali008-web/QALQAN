import type { ApiError } from '../lib/api'
import { useApp } from '../context/AppContext'
import { useT } from '../lib/i18n'

interface ErrorBannerProps {
  error: ApiError
  onDismiss: () => void
}

/**
 * Dismissible banner shown above a form when an ApiError occurs. Prefers the
 * server-provided message_[lang]; falls back to a generic bilingual string
 * when the error carries no message fields (e.g. network failure).
 */
export default function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  const { lang } = useApp()
  const t = useT()
  const serverMessage = lang === 'kk' ? error.message_kk : error.message_ru
  const message = serverMessage || t('error_generic')

  return (
    <div className="flex items-start gap-3 rounded-2xl border-2 border-[#D7263D] bg-[#D7263D]/10 px-4 py-3 text-[#D7263D]">
      <span className="mt-0.5 text-2xl" aria-hidden="true">
        ⚠️
      </span>
      <p className="flex-1 text-base font-semibold">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t('error_close')}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-2xl leading-none font-bold text-[#D7263D] active:scale-95"
      >
        ×
      </button>
    </div>
  )
}
