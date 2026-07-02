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
        className="text-5xl"
        style={{ animation: 'shield-pulse 1.4s ease-in-out infinite' }}
        aria-hidden="true"
      >
        🛡️
      </span>
      {label && <span className="text-base text-[#0F2A5F]/70">{label}</span>}
    </div>
  )
}
