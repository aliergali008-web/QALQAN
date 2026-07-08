import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useT } from '../lib/i18n'
import { MicIcon } from './Icons'

interface PushToTalkButtonProps {
  onPressStart: () => void
  onPressEnd: () => void
  disabled?: boolean
}

/**
 * Big hold-to-talk button for the F3 call. Driven by pointer events so
 * Playwright can dispatch pointerdown/pointerup directly; onPointerCancel
 * and onPointerLeave are treated as a release too (finger sliding off the
 * button must never leave the recorder stuck "on"). setPointerCapture on
 * down guarantees the matching up/cancel is delivered to this element even
 * if the pointer moves outside its bounds first.
 */
export default function PushToTalkButton({
  onPressStart,
  onPressEnd,
  disabled,
}: PushToTalkButtonProps) {
  const t = useT()
  const [pressed, setPressed] = useState(false)
  // Idempotency guard lives in a ref, not inside the setPressed updater:
  // calling onPressEnd() as a side effect of a state updater trips React
  // StrictMode's double-invocation of updaters (it did — real bug found
  // during the F5 audit) and can fire the parent's handler twice or drop
  // the resulting state update.
  const pressedRef = useRef(false)

  const handleDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled) return
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is best-effort — unsupported pointer types just
      // fall back to normal event bubbling.
    }
    pressedRef.current = true
    setPressed(true)
    onPressStart()
  }

  const handleUp = () => {
    if (!pressedRef.current) return
    pressedRef.current = false
    setPressed(false)
    onPressEnd()
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      onPointerLeave={handleUp}
      data-testid="push-to-talk"
      className={[
        'liquid-button mx-auto flex min-h-[64px] w-[220px] touch-none items-center justify-center gap-3 rounded-full text-base font-extrabold transition-transform select-none',
        pressed ? 'scale-[0.96] bg-white/24 text-white' : '',
        'disabled:cursor-not-allowed',
      ].join(' ')}
    >
      <MicIcon className="h-5 w-5" />
      {t('call_ptt_label')}
    </button>
  )
}
