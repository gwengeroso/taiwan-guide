import { useEffect, useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import clsx from 'clsx'

export function Notice() {
  const notice = useAppStore((s) => s.notice)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!notice) return
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 1500)
    return () => clearTimeout(t)
  }, [notice])

  if (!notice) return null

  return (
    <div
      className={clsx(
        'pointer-events-none absolute left-1/2 top-4 z-[500] -translate-x-1/2 rounded-full bg-bg-dark px-4 py-2 text-xs font-medium text-white shadow-md transition-opacity duration-200',
        visible ? 'opacity-100' : 'opacity-0',
      )}
    >
      {notice.msg}
    </div>
  )
}
