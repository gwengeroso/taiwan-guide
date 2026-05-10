import { useMemo } from 'react'
import { useAppStore } from '../store/useAppStore'
import places from '../data/places.json'
import type { Place } from '../lib/types'
import { isFree, isOpenNow } from '../lib/utils'

interface HeaderProps {
  onOpenFavorites: () => void
  onOpenDayPlan: () => void
}

export function Header({ onOpenFavorites, onOpenDayPlan }: HeaderProps) {
  const filters = useAppStore((s) => s.filters)
  const favorites = useAppStore((s) => s.favorites)
  const dayPlan = useAppStore((s) => s.dayPlan)
  const currency = useAppStore((s) => s.currency)
  const setCurrency = useAppStore((s) => s.setCurrency)

  const visible = useMemo(() => {
    const all = places as unknown as Place[]
    return all.filter((p) => {
      if (filters.type !== 'all' && p.category !== filters.type) return false
      if (!filters.priorities.includes(p.priority)) return false
      if (!filters.regions.includes(p.regionGroup)) return false
      if (filters.search) {
        const q = filters.search.toLowerCase()
        const hay = (
          p.name +
          ' ' +
          p.region +
          ' ' +
          (p.mustTry || '') +
          ' ' +
          (p.notes || '') +
          ' ' +
          (p.specialty || '')
        ).toLowerCase()
        if (!hay.includes(q)) return false
      }
      if (filters.quick.includes('open-now') && isOpenNow(p.hours) === false) return false
      if (filters.quick.includes('free-only') && !isFree(p)) return false
      if (filters.quick.includes('indoor-only') && p.io !== 'Indoor' && p.io !== 'Mix')
        return false
      if (filters.quick.includes('favorites') && !favorites.includes(p.id)) return false
      return true
    }).length
  }, [filters, favorites])

  const planned = Object.keys(dayPlan).length
  const days = new Set(Object.values(dayPlan)).size

  return (
    <header className="z-[1000] flex flex-shrink-0 items-center gap-4 border-b border-white/10 bg-bg-dark px-5 py-3 text-white max-md:flex-wrap max-md:gap-2 max-md:px-3.5 max-md:py-2.5">
      <div className="flex-shrink-0 font-display text-[22px] font-semibold tracking-tight max-md:text-[17px]">
        <span className="mr-1.5 inline-block">🇹🇼</span>
        Taiwan Trip Map
        <span className="ml-2 font-body text-xs font-normal uppercase tracking-wider opacity-70 max-md:hidden">
          Late May 2026
        </span>
      </div>

      <div className="ml-auto flex items-center gap-3.5 text-xs max-md:order-4 max-md:ml-0 max-md:mt-1 max-md:w-full max-md:flex-wrap max-md:gap-1.5">
        <Stat>
          📍 <strong className="font-semibold text-[#F4A261]">{visible}</strong> showing
        </Stat>
        <Stat>
          ❤️ <strong className="font-semibold text-[#F4A261]">{favorites.length}</strong> saved
        </Stat>
        <Stat>
          📅 <strong className="font-semibold text-[#F4A261]">{planned}</strong> planned ·{' '}
          <strong className="font-semibold text-[#F4A261]">{days}</strong>{' '}
          {days === 1 ? 'day' : 'days'}
        </Stat>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2">
        <div className="flex rounded-full border border-white/15 bg-white/10 p-0.5">
          {(['TWD', 'PHP'] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className={
                'rounded-full px-3 py-1.5 font-body text-xs font-medium transition-all ' +
                (currency === c
                  ? 'bg-white text-bg-dark'
                  : 'text-white/60 hover:text-white')
              }
            >
              {c === 'PHP' ? '₱ PHP' : 'TWD'}
            </button>
          ))}
        </div>

        <IconBtn onClick={onOpenFavorites}>❤️ Saved</IconBtn>
        <IconBtn onClick={onOpenDayPlan}>📅 Day Plan</IconBtn>
      </div>
    </header>
  )
}

function Stat({ children }: { children: React.ReactNode }) {
  return (
    <span className="whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-3 py-1.5 max-md:px-2.5 max-md:py-1 max-md:text-[10px]">
      {children}
    </span>
  )
}

function IconBtn({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 font-body text-[13px] font-medium text-white transition-all hover:border-white/25 hover:bg-white/15 max-md:px-2.5 max-md:py-1.5 max-md:text-xs"
    >
      {children}
    </button>
  )
}
