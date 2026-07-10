import type { ReactNode } from 'react'
import { useApp } from '../context/AppContext'
import { useT } from '../lib/i18n'
import type { StrKey } from '../lib/i18n'
import type { ClassificationResult, Verdict } from '../lib/types'
import BigButton from './BigButton'

interface VerdictAlertProps {
  result: ClassificationResult
  onClose: () => void
  /** Optional transcript (used by F2/audio checks) with dangerous_phrases highlighted. */
  transcript?: string
}

interface VerdictTheme {
  bg: string
  icon: string
  titleKey: StrKey
  subtitleKey?: StrKey
}

const THEME: Record<Verdict, VerdictTheme> = {
  scam: {
    bg: '#D7263D',
    icon: '🚨',
    titleKey: 'verdict_scam_title',
    subtitleKey: 'verdict_scam_subtitle',
  },
  suspicious: {
    bg: '#E8A13D',
    icon: '⚠️',
    titleKey: 'verdict_suspicious_title',
  },
  safe: {
    bg: '#1E8E5A',
    icon: '✅',
    titleKey: 'verdict_safe_title',
  },
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Case-insensitive substring highlighting of dangerous_phrases inside a
 * transcript. Phrases that don't occur in the transcript are silently
 * skipped (no error, no placeholder).
 */
function highlightDangerousPhrases(text: string, phrases: string[]): ReactNode {
  const valid = phrases.map((p) => p.trim()).filter(Boolean)
  if (valid.length === 0) return text

  const pattern = new RegExp(valid.map(escapeRegExp).join('|'), 'gi')
  const nodes: ReactNode[] = []
  let lastIndex = 0
  let key = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    nodes.push(
      <mark key={key++} className="rounded bg-red-200 px-0.5">
        {match[0]}
      </mark>,
    )
    lastIndex = match.index + match[0].length
    if (match[0].length === 0) {
      pattern.lastIndex += 1
    }
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }
  return nodes
}

/**
 * Full-screen result overlay. Rendered with `absolute inset-0` inside
 * PhoneFrame's (now position:relative) screen container, so it covers the
 * header and tab bar too. NEVER render `result.source` — it's an internal
 * implementation detail (live/cache/heuristic), not user-facing.
 */
export default function VerdictAlert({ result, onClose, transcript }: VerdictAlertProps) {
  const { lang } = useApp()
  const t = useT()
  const theme = THEME[result.verdict]
  const explanation = lang === 'kk' ? result.explanation_kk : result.explanation_ru
  const advice = lang === 'kk' ? result.advice_kk : result.advice_ru

  return (
    <div
      role="alert"
      className="absolute inset-0 z-50 flex flex-col overflow-y-auto px-5 pt-10 pb-6 text-white"
      style={{
        backgroundColor: theme.bg,
        animation:
          result.verdict === 'scam'
            ? 'qalqan-alert-in 0.25s ease-out, qalqan-alert-shake 0.5s ease-in-out 0.25s'
            : 'qalqan-alert-in 0.25s ease-out',
      }}
    >
      <div className="flex flex-1 flex-col items-center text-center">
        <span className="text-7xl" aria-hidden="true">
          {theme.icon}
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-wide text-balance">
          {t(theme.titleKey)}
        </h1>
        {theme.subtitleKey && (
          <p className="mt-2 text-xl font-bold text-balance">{t(theme.subtitleKey)}</p>
        )}

        <div className="mt-6 w-full rounded-2xl bg-white p-5 text-left text-[#0F2A5F] shadow-lg">
          <p className="text-base font-bold">
            {t('verdict_risk_label')}: {result.confidence}%
          </p>

          {result.matched_pattern && (
            <div className="mt-3">
              <p className="text-sm font-semibold text-[#0F2A5F]/60">
                {t('verdict_pattern_label')}
              </p>
              <p className="text-lg font-bold">{result.matched_pattern}</p>
            </div>
          )}

          <div className="mt-3">
            <p className="text-lg leading-snug">{explanation}</p>
          </div>

          <div className="mt-4 rounded-xl bg-[#0F2A5F]/5 p-3">
            <p className="text-sm font-semibold text-[#0F2A5F]/60">
              {t('verdict_advice_label')}
            </p>
            <p className="text-lg font-bold leading-snug">{advice}</p>
          </div>

          {transcript && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-[#0F2A5F]/60">
                {t('verdict_transcript_label')}
              </p>
              <p className="text-lg leading-relaxed">
                {highlightDangerousPhrases(transcript, result.dangerous_phrases)}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 shrink-0">
        <BigButton onClick={onClose} className="!bg-white !text-[#0F2A5F] disabled:!bg-white/40">
          {t('verdict_close_button')}
        </BigButton>
      </div>
    </div>
  )
}
