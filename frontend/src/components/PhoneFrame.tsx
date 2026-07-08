import type { ReactNode } from 'react'

interface PhoneFrameProps {
  children: ReactNode
}

/**
 * A 390x844 phone-shaped frame used to present the app inside a projector
 * demo. Scales down gracefully on short viewports while preserving the
 * phone aspect ratio.
 */
export default function PhoneFrame({ children }: PhoneFrameProps) {
  return (
    <div
      className="liquid-shell glass-panel relative mx-auto flex h-[844px] max-h-[95vh] w-[390px] max-w-[95vw] flex-col overflow-hidden rounded-[3rem] border-[8px] border-white/25 shadow-[0_30px_80px_rgba(0,0,0,0.5)]"
      style={{ aspectRatio: '390 / 844' }}
    >
      {/* Notch */}
      <div className="pointer-events-none absolute top-0 left-1/2 z-30 h-6 w-32 -translate-x-1/2 rounded-b-2xl border-x border-b border-white/10 bg-white/10 backdrop-blur-md" />
      <div className="pointer-events-none absolute -top-16 -right-16 z-0 h-48 w-48 rounded-full bg-orange-300/20 blur-[70px]" />
      <div className="pointer-events-none absolute top-48 -left-20 z-0 h-48 w-48 rounded-full bg-blue-300/18 blur-[70px]" />
      <div className="pointer-events-none absolute -right-16 bottom-28 z-0 h-56 w-56 rounded-full bg-emerald-300/14 blur-[80px]" />

      {/* Screen content — position:relative so full-screen overlays (e.g.
          VerdictAlert) can use `absolute inset-0` and cover the header and
          tab bar as well, without escaping the phone frame bounds. */}
      <div className="qalqan-frame hide-scrollbar relative z-10 flex h-full w-full flex-col overflow-y-auto text-white">
        {children}
      </div>
    </div>
  )
}
