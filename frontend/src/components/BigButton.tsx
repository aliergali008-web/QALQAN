import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface BigButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
}

/**
 * Primary action button, sized for elder-friendly touch targets.
 */
export default function BigButton({ children, className, disabled, ...rest }: BigButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={[
        'liquid-button min-h-[64px] w-full rounded-[24px] px-6 text-lg font-extrabold tracking-tight transition-transform active:scale-[0.98]',
        'disabled:cursor-not-allowed disabled:active:scale-100',
        className ?? '',
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  )
}
