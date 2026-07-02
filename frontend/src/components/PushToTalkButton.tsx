import { useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useT } from '../lib/i18n'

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

  const handleDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled) return
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is best-effort — unsupported pointer types just
      // fall back to normal event bubbling.
    }
    setPressed(true)
    onPressStart()
  }

  const handleUp = () => {
    setPressed((wasPressed) => {
      if (wasPressed) onPressEnd()
      return false
    })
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
        'min-h-[72px] w-full touch-none rounded-2xl text-xl font-bold transition-transform select-none',
        pressed ? 'scale-[0.97] bg-[#0F2A5F]/80 text-white' : 'bg-[#0F2A5F] text-white',
        'disabled:cursor-not-allowed disabled:bg-[#0F2A5F]/30',
      ].join(' ')}
    >
      {t('call_ptt_label')}
    </button>
  )
}
