import { useState } from 'react'
import type { ReactNode } from 'react'
import { useApp } from '../context/AppContext'
import { useT } from '../lib/i18n'
import type { StrKey } from '../lib/i18n'
import type { ClassificationResult, Verdict } from '../lib/types'
import BigButton from './BigButton'
import { CheckCircleIcon, ShieldIcon } from './Icons'

interface VerdictAlertProps {
  result: ClassificationResult
  onClose: () => void
  /** Optional transcript (used by F2/audio checks) with dangerous_phrases highlighted. */
  transcript?: string
}

interface VerdictTheme {
  bg: string
  accent: string
  icon: string
  titleKey: StrKey
  subtitleKey?: StrKey
}

const THEME: Record<Verdict, VerdictTheme> = {
  scam: {
    bg: 'linear-gradient(160deg, rgba(147,0,10,0.95), rgba(255,81,106,0.82))',
    accent: 'var(--qalqan-red)',
    icon: '!',
    titleKey: 'verdict_scam_title',
    subtitleKey: 'verdict_scam_subtitle',
  },
  suspicious: {
    bg: 'linear-gradient(160deg, rgba(90,55,6,0.96), rgba(248,196,113,0.72))',
    accent: 'var(--qalqan-amber)',
    icon: '!',
    titleKey: 'verdict_suspicious_title',
  },
  safe: {
    bg: 'linear-gradient(160deg, rgba(0,56,36,0.96), rgba(78,222,163,0.74))',
    accent: 'var(--qalqan-green)',
    icon: '',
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
      <mark key={key++} className="rounded bg-white/22 px-1 text-white">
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
  const [expandedPattern, setExpandedPattern] = useState<string | null>(result.matched_pattern || null)
  const explanation = lang === 'kk' ? result.explanation_kk : result.explanation_ru
  const advice = lang === 'kk' ? result.advice_kk : result.advice_ru
  const patterns = [
    ...result.dangerous_phrases.filter((pattern) => pattern !== result.matched_pattern),
    result.scam_type !== 'none' ? String(result.scam_type).replace(/_/g, ' ') : '',
  ]
    .map((pattern) => pattern.trim())
    .filter(Boolean)
    .slice(0, 6)

  return (
    <div
      role="alert"
      className="absolute inset-0 z-50 flex flex-col overflow-y-auto px-5 pt-10 pb-6 text-white"
      style={{
        background: theme.bg,
        animation:
          result.verdict === 'scam'
            ? 'qalqan-alert-in 0.25s ease-out, qalqan-alert-shake 0.5s ease-in-out 0.25s'
            : 'qalqan-alert-in 0.25s ease-out',
      }}
    >
      <div className="flex flex-1 flex-col items-center text-center">
        <span
          className="glass-panel-soft flex h-24 w-24 items-center justify-center rounded-full text-5xl font-black text-white shadow-[0_0_42px_rgba(255,255,255,0.28)]"
          aria-hidden="true"
        >
          {result.verdict === 'safe' ? <CheckCircleIcon className="h-14 w-14" /> : theme.icon}
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-balance text-shadow-soft">
          {t(theme.titleKey)}
        </h1>
        {theme.subtitleKey && (
          <p className="mt-2 text-xl font-bold text-balance text-white/82">{t(theme.subtitleKey)}</p>
        )}

        <div className="glass-panel mt-6 w-full rounded-[2rem] p-5 text-left text-white">
          <div className="verdict-insight-grid">
            <div
              className="verdict-risk-gauge"
              style={{
                background: `conic-gradient(${theme.accent} ${result.confidence * 3.6}deg, rgba(255,255,255,0.14) 0deg)`,
              }}
            >
              <span>
                <strong>{result.confidence}%</strong>
                <small>Confidence</small>
              </span>
            </div>
            <div className="verdict-ai-summary">
              <p className="text-base font-extrabold text-white/72">
                {t('verdict_risk_label')}: {result.confidence}%
              </p>
              <div className="verdict-info-pills">
                <span>Overall Risk</span>
                <span>{String(result.scam_type).replace(/_/g, ' ')}</span>
              </div>
              <p className="mt-3 text-lg font-semibold leading-snug text-white/84">{explanation}</p>
            </div>
          </div>

          {result.matched_pattern && (
            <div className="mt-3">
              <p className="text-sm font-bold text-white/45">
                {t('verdict_pattern_label')}
              </p>
              <p className="text-lg font-extrabold text-shadow-soft">{result.matched_pattern}</p>
            </div>
          )}

          <div className="verdict-pattern-grid">
            {patterns.map((pattern) => {
              const open = expandedPattern === pattern
              return (
                <button
                  key={pattern}
                  type="button"
                  onClick={() => setExpandedPattern(open ? null : pattern)}
                  className={['verdict-pattern-card', open ? 'verdict-pattern-card-open' : ''].join(' ')}
                >
                  <span>
                    <strong>{pattern}</strong>
                    <small>Detected pattern</small>
                  </span>
                  {open && (
                    <p>
                      This signal raised the score because scammers use it to create pressure,
                      collect codes, or impersonate a trusted organization.
                    </p>
                  )}
                </button>
              )
            })}
          </div>

          <div className="glass-panel-soft mt-4 rounded-2xl p-3">
            <p className="text-sm font-bold text-white/45">
              {t('verdict_advice_label')}
            </p>
            <p className="text-lg font-extrabold leading-snug text-white">{advice}</p>
          </div>

          {transcript && (
            <div className="mt-4">
              <p className="text-sm font-bold text-white/45">
                {t('verdict_transcript_label')}
              </p>
              <p className="text-lg font-semibold leading-relaxed text-white/82">
                {highlightDangerousPhrases(transcript, result.dangerous_phrases)}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 shrink-0">
        <BigButton onClick={onClose} className="!bg-white/22 !text-white disabled:!bg-white/12">
          <span className="mr-2 inline-flex align-middle">
            <ShieldIcon className="h-5 w-5" />
          </span>
          {t('verdict_close_button')}
        </BigButton>
      </div>
    </div>
  )
}
