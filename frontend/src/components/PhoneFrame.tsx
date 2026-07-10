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
      className="relative mx-auto flex h-[844px] max-h-[95vh] w-[390px] max-w-[95vw] flex-col overflow-hidden rounded-[3rem] border-[10px] border-black bg-[#F5F7FA] shadow-[0_25px_60px_rgba(0,0,0,0.55)]"
      style={{ aspectRatio: '390 / 844' }}
    >
      {/* Notch */}
      <div className="pointer-events-none absolute top-0 left-1/2 z-20 h-7 w-36 -translate-x-1/2 rounded-b-2xl bg-black" />

      {/* Screen content — position:relative so full-screen overlays (e.g.
          VerdictAlert) can use `absolute inset-0` and cover the header and
          tab bar as well, without escaping the phone frame bounds. */}
      <div className="qalqan-frame relative flex h-full w-full flex-col overflow-y-auto">
        {children}
      </div>
    </div>
  )
}
