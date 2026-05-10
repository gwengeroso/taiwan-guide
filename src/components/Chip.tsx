import clsx from 'clsx'
import type { ReactNode } from 'react'

interface ChipProps {
  active?: boolean
  onClick?: () => void
  variant?: 'default' | 'must-do' | 'highly-rec' | 'nice-to-have'
  children: ReactNode
}

export function Chip({ active, onClick, variant = 'default', children }: ChipProps) {
  const baseClasses =
    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer'

  const inactive =
    'border-[rgba(26,46,46,0.12)] bg-bg-card text-ink-muted hover:border-[rgba(26,46,46,0.25)] hover:text-ink'

  const activeClasses = {
    default: 'border-ink bg-ink text-bg',
    'must-do': 'border-red-brand bg-red-brand text-white',
    'highly-rec': 'border-amber-brand bg-amber-brand text-white',
    'nice-to-have': 'border-jade-brand bg-jade-brand text-white',
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(baseClasses, active ? activeClasses[variant] : inactive)}
    >
      {children}
    </button>
  )
}
