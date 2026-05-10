import { useAppStore } from '../store/useAppStore'
import { Chip } from './Chip'
import type { Priority, QuickFilter, RegionGroup } from '../lib/types'

const PRIORITIES: { value: Priority; label: string; variant: Priority }[] = [
  { value: 'must-do', label: '🔴 Must', variant: 'must-do' },
  { value: 'highly-rec', label: '🟡 Top picks', variant: 'highly-rec' },
  { value: 'nice-to-have', label: '🟢 If time', variant: 'nice-to-have' },
]

const REGIONS: { value: RegionGroup; label: string }[] = [
  { value: 'taipei', label: 'Taipei' },
  { value: 'near-taipei', label: 'Near' },
  { value: 'north-coast', label: 'N Coast' },
  { value: 'northeast', label: 'NE' },
  { value: 'central', label: 'Central' },
  { value: 'south-far', label: 'South+Far' },
]

const QUICK: { value: QuickFilter; label: string }[] = [
  { value: 'open-now', label: '🕐 Open now' },
  { value: 'free-only', label: '🆓 Free' },
  { value: 'indoor-only', label: '☔ Indoor' },
  { value: 'favorites', label: '❤️ Saved' },
]

export function FilterBar() {
  const filters = useAppStore((s) => s.filters)
  const setSearch = useAppStore((s) => s.setSearch)
  const setType = useAppStore((s) => s.setType)
  const togglePriority = useAppStore((s) => s.togglePriority)
  const toggleRegion = useAppStore((s) => s.toggleRegion)
  const toggleQuick = useAppStore((s) => s.toggleQuick)

  return (
    <div className="filter-bar z-[999] flex flex-shrink-0 flex-wrap items-center gap-3 border-b border-[rgba(26,46,46,0.12)] bg-bg-card px-5 py-3 shadow-[0_1px_0_rgba(0,0,0,0.03)] max-md:flex-nowrap max-md:gap-2 max-md:overflow-x-auto max-md:px-3.5 max-md:py-2.5">
        <div className="relative min-w-[220px] flex-[0_0_240px] max-md:min-w-[180px] max-md:flex-[0_0_180px]">
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search places, food..."
            autoComplete="off"
            className="w-full rounded-md border border-[rgba(26,46,46,0.12)] bg-bg py-2 pl-9 pr-3.5 font-body text-sm text-ink transition-colors focus:border-jade-brand focus:bg-white focus:outline-none"
          />
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm opacity-60">
            🔍
          </span>
        </div>

        <FilterGroup label="Type">
          <Chip active={filters.type === 'all'} onClick={() => setType('all')}>
            All
          </Chip>
          <Chip
            active={filters.type === 'attraction'}
            onClick={() => setType('attraction')}
          >
            🏯 Spots
          </Chip>
          <Chip
            active={filters.type === 'restaurant'}
            onClick={() => setType('restaurant')}
          >
            🍜 Eats
          </Chip>
        </FilterGroup>

        <Divider />

        <FilterGroup label="Priority">
          {PRIORITIES.map((p) => (
            <Chip
              key={p.value}
              active={filters.priorities.includes(p.value)}
              onClick={() => togglePriority(p.value)}
              variant={p.variant}
            >
              {p.label}
            </Chip>
          ))}
        </FilterGroup>

        <Divider />

        <FilterGroup label="Region">
          {REGIONS.map((r) => (
            <Chip
              key={r.value}
              active={filters.regions.includes(r.value)}
              onClick={() => toggleRegion(r.value)}
            >
              {r.label}
            </Chip>
          ))}
        </FilterGroup>

        <Divider />

        <FilterGroup label="Quick">
          {QUICK.map((q) => (
            <Chip
              key={q.value}
              active={filters.quick.includes(q.value)}
              onClick={() => toggleQuick(q.value)}
            >
              {q.label}
            </Chip>
          ))}
        </FilterGroup>
    </div>
  )
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-shrink-0 items-center gap-1.5">
      <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted max-md:hidden">
        {label}
      </span>
      {children}
    </div>
  )
}

function Divider() {
  return <div className="h-6 w-px bg-[rgba(26,46,46,0.12)] max-md:hidden" />
}
