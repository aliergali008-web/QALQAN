import { useT } from '../lib/i18n'
import BigButton from './BigButton'
import { PhoneIcon } from './Icons'

interface IncomingCallScreenProps {
  onAnswer: () => void
}

/**
 * Full-screen ringing state for the F3 simulated call, rendered with
 * `absolute inset-0` inside a `position:relative` page wrapper (same
 * convention as VerdictAlert). Answer-only: a decline control isn't needed
 * for the demo, and red is reserved for scam verdicts so it's never used
 * here even as an accent.
 */
export default function IncomingCallScreen({ onAnswer }: IncomingCallScreenProps) {
  const t = useT()

  return (
    <div className="liquid-shell absolute inset-0 z-40 flex flex-col items-center justify-between px-6 py-12 text-white">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <span
          className="glass-panel-soft flex h-32 w-32 items-center justify-center rounded-full text-white shadow-[0_0_48px_rgba(173,198,255,0.42)]"
          style={{ animation: 'shield-pulse 1.4s ease-in-out infinite' }}
        >
          <PhoneIcon className="h-16 w-16" />
        </span>
        <p className="text-2xl font-extrabold tracking-tight text-shadow-soft">
          {t('call_incoming_label')}
        </p>
        <p className="text-xl font-semibold text-white/64">{t('call_incoming_caller')}</p>
      </div>

      <div className="w-full shrink-0">
        <BigButton
          onClick={onAnswer}
          className="!bg-[var(--qalqan-green)]/22 !text-white shadow-[0_0_32px_rgba(78,222,163,0.24)]"
        >
          {t('call_answer_button')}
        </BigButton>
      </div>
    </div>
  )
}
