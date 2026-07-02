import { useT } from '../lib/i18n'
import BigButton from './BigButton'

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
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-between bg-[#0F2A5F] px-6 py-12 text-white">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <span
          className="flex h-28 w-28 items-center justify-center rounded-full bg-white/10 text-6xl"
          style={{ animation: 'shield-pulse 1.4s ease-in-out infinite' }}
          aria-hidden="true"
        >
          📞
        </span>
        <p className="text-2xl font-bold">{t('call_incoming_label')}</p>
        <p className="text-xl text-white/70">{t('call_incoming_caller')}</p>
      </div>

      <div className="w-full shrink-0">
        <BigButton onClick={onAnswer} className="!bg-[#1E8E5A]">
          {t('call_answer_button')}
        </BigButton>
      </div>
    </div>
  )
}
