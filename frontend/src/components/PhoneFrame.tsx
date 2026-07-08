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
      className="qalqan-phone-shell relative mx-auto flex h-[844px] max-h-[95vh] w-[390px] max-w-[95vw] flex-col overflow-hidden rounded-[3rem]"
      style={{ aspectRatio: '390 / 844' }}
    >
      {/* Notch */}
      <div className="pointer-events-none absolute top-0 left-1/2 z-30 h-6 w-32 -translate-x-1/2 rounded-b-2xl border-x border-b border-white/10 bg-white/10 backdrop-blur-md" />
      <div className="phone-ambient phone-ambient-blue" />
      <div className="phone-ambient phone-ambient-purple" />
      <div className="phone-ambient phone-ambient-teal" />

      {/* Screen content — position:relative so full-screen overlays (e.g.
          VerdictAlert) can use `absolute inset-0` and cover the header and
          tab bar as well, without escaping the phone frame bounds. */}
      <div className="qalqan-frame hide-scrollbar relative z-10 flex h-full w-full flex-col overflow-y-auto text-white">
        {children}
      </div>
    </div>
  )
}
