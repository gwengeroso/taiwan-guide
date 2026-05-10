import * as Dialog from '@radix-ui/react-dialog'
import places from '../data/places.json'
import { useAppStore } from '../store/useAppStore'
import type { Place, Priority, RegionGroup } from '../lib/types'
import clsx from 'clsx'

interface Combo {
  id: string
  label: string
  apply: (api: Pick<ReturnType<typeof useAppStore.getState>, 'setFilters' | 'showNotice'>) => void
}

const COMBOS: Combo[] = [
  {
    id: 'taipei-classic',
    label: '🏯 Taipei classic',
    apply: ({ setFilters, showNotice }) => {
      setFilters({
        regions: ['taipei'],
        priorities: ['must-do', 'highly-rec'],
        type: 'all',
        quick: [],
      })
      showNotice('🏯 Showing Taipei classics')
    },
  },
  {
    id: 'north-coast',
    label: '🌊 North Coast loop',
    apply: ({ setFilters, showNotice }) => {
      setFilters({
        regions: ['north-coast', 'near-taipei'],
        priorities: ['must-do', 'highly-rec', 'nice-to-have'] as Priority[],
        type: 'all',
        quick: [],
      })
      showNotice('🌊 Showing North Coast loop')
    },
  },
  {
    id: 'taipei-foodie',
    label: '🥟 Foodie crawl',
    apply: ({ setFilters, showNotice }) => {
      setFilters({
        regions: ['taipei'],
        priorities: ['must-do', 'highly-rec', 'nice-to-have'] as Priority[],
        type: 'restaurant',
        quick: [],
      })
      showNotice('🥟 Foodie crawl mode')
    },
  },
  {
    id: 'rainy-day',
    label: '☔ Rainy backup',
    apply: ({ setFilters, showNotice }) => {
      setFilters({
        regions: [
          'taipei',
          'near-taipei',
          'north-coast',
          'northeast',
          'central',
          'south-far',
        ] as RegionGroup[],
        priorities: ['must-do', 'highly-rec', 'nice-to-have'] as Priority[],
        type: 'all',
        quick: ['indoor-only'],
      })
      showNotice('☔ Indoor-friendly spots only')
    },
  },
  {
    id: 'must-do',
    label: '🔴 Must-do shortlist',
    apply: ({ setFilters, showNotice }) => {
      setFilters({
        regions: [
          'taipei',
          'near-taipei',
          'north-coast',
          'northeast',
          'central',
          'south-far',
        ] as RegionGroup[],
        priorities: ['must-do'],
        type: 'all',
        quick: [],
      })
      showNotice('🔴 Must-do shortlist only')
    },
  },
]

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DayPlanModal({ open, onOpenChange }: Props) {
  const dayPlan = useAppStore((s) => s.dayPlan)
  const favorites = useAppStore((s) => s.favorites)
  const setDay = useAppStore((s) => s.setDay)
  const setSelected = useAppStore((s) => s.setSelected)
  const setFilters = useAppStore((s) => s.setFilters)
  const showNotice = useAppStore((s) => s.showNotice)

  const all = places as unknown as Place[]
  const planned = Object.keys(dayPlan).length
  const dayNums = [...new Set(Object.values(dayPlan))].sort()

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[1100] flex items-center justify-center bg-[rgba(26,46,46,0.6)] p-7 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content className="scroll-themed fixed inset-0 z-[1100] m-auto flex max-h-[calc(100vh-60px)] max-w-[800px] flex-col overflow-y-auto rounded-lg bg-bg-card shadow-lg max-md:m-3 max-md:max-h-[calc(100vh-24px)]">
          <div className="sticky top-0 z-[5] flex items-center justify-between border-b border-[rgba(26,46,46,0.12)] bg-bg-card px-5 py-4">
            <Dialog.Title className="font-display text-[22px] font-semibold">
              📅 My Day Plan
            </Dialog.Title>
            <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(26,46,46,0.12)] bg-bg text-base">
              ×
            </Dialog.Close>
          </div>

          <div className="p-5">
            <div className="mb-4 flex flex-wrap gap-5 rounded-md bg-gradient-to-br from-bg-dark to-[#2A4040] px-4 py-3.5 text-white">
              <Stat num={planned} lbl="Places planned" />
              <Stat num={dayNums.length} lbl="Days used" />
              <Stat num={favorites.length} lbl="❤️ Saved" />
            </div>

            <div className="mb-4">
              <div className="mb-2 text-[13px] text-ink-muted">
                💡 Smart combos — quick day ideas:
              </div>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {COMBOS.map((combo) => (
                  <button
                    key={combo.id}
                    onClick={() => {
                      combo.apply({ setFilters, showNotice })
                      onOpenChange(false)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(26,46,46,0.12)] bg-bg px-3 py-1.5 font-body text-xs font-medium text-ink transition-all hover:border-bg-dark hover:bg-bg-dark hover:text-white"
                  >
                    {combo.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
              {[1, 2, 3, 4, 5].map((d) => {
                const dayPlaces = all.filter((p) => dayPlan[p.id] === d)
                return (
                  <div
                    key={d}
                    className="min-h-[100px] rounded-md border border-[rgba(26,46,46,0.12)] bg-bg p-3"
                  >
                    <div className="mb-2.5 flex items-center justify-between font-display text-base font-semibold">
                      <span>Day {d}</span>
                      <span className="rounded-full bg-bg-dark px-2 py-0.5 font-body text-[11px] font-medium text-white">
                        {dayPlaces.length}
                      </span>
                    </div>
                    {dayPlaces.length === 0 ? (
                      <div className="px-2 py-4 text-center text-[11px] italic text-ink-light">
                        Empty — click any pin and "Add to day"
                      </div>
                    ) : (
                      dayPlaces.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            setSelected(p.id)
                            onOpenChange(false)
                          }}
                          className="mb-1.5 flex cursor-pointer items-center gap-1.5 rounded-sm border border-[rgba(26,46,46,0.12)] bg-bg-card px-2.5 py-2 text-xs transition-colors hover:border-ink"
                        >
                          <span
                            className={clsx(
                              'h-2 w-2 flex-shrink-0 rounded-full',
                              p.priority === 'must-do' && 'bg-red-brand',
                              p.priority === 'highly-rec' && 'bg-amber-brand',
                              p.priority === 'nice-to-have' && 'bg-jade-brand',
                            )}
                          />
                          <span className="flex-1 leading-snug">{p.name}</span>
                          <span
                            onClick={(e) => {
                              e.stopPropagation()
                              setDay(p.id, null)
                            }}
                            className="cursor-pointer px-1 text-[11px] text-ink-light hover:text-red-brand"
                            title="Remove"
                          >
                            ✕
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Stat({ num, lbl }: { num: number; lbl: string }) {
  return (
    <div>
      <div className="font-display text-[22px] font-semibold text-[#F4A261]">{num}</div>
      <div className="text-[11px] uppercase tracking-wider opacity-70">{lbl}</div>
    </div>
  )
}
