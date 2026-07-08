import { ShieldIcon } from './Icons'

interface SpinnerProps {
  label?: string
}

/**
 * Shield-pulse loading indicator: a pulsing shield emoji with an optional
 * bilingual label underneath.
 */
export default function Spinner({ label }: SpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <span
        className="glass-panel-soft flex h-16 w-16 items-center justify-center rounded-full text-white/78"
        style={{ animation: 'shield-pulse 1.4s ease-in-out infinite' }}
      >
        <ShieldIcon className="h-8 w-8" />
      </span>
      {label && <span className="text-base font-semibold text-white/62">{label}</span>}
    </div>
  )
}
