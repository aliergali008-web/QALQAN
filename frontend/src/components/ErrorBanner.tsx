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
    // Amber, not red: red is reserved for scam-verdict alert contexts
    // (VerdictAlert scam bg, scam feed-card accents/🚨, unseen-events badge).
    // This banner reports system/network failures, not a scam finding, so
    // using scam-red here would send the wrong signal to an elder user.
    <div className="glass-panel flex items-start gap-3 rounded-2xl border-[var(--qalqan-amber)]/35 bg-[var(--qalqan-amber)]/12 px-4 py-3 text-white">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--qalqan-amber)]/18 text-sm font-extrabold text-[var(--qalqan-amber)]">
        !
      </span>
      <p className="flex-1 text-base font-semibold">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t('error_close')}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-2xl leading-none font-bold text-white/70 active:scale-95"
      >
        ×
      </button>
    </div>
  )
}
