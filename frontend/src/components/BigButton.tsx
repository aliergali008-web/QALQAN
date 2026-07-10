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
        'min-h-[64px] w-full rounded-2xl bg-[#0F2A5F] px-6 text-2xl font-bold text-white transition-transform active:scale-[0.98]',
        'disabled:cursor-not-allowed disabled:bg-[#0F2A5F]/40 disabled:active:scale-100',
        className ?? '',
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  )
}
