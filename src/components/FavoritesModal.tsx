import * as Dialog from '@radix-ui/react-dialog'
import places from '../data/places.json'
import { useAppStore } from '../store/useAppStore'
import type { Place } from '../lib/types'
import { PRIORITY_LABELS } from '../lib/utils'
import clsx from 'clsx'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function FavoritesModal({ open, onOpenChange }: Props) {
  const favorites = useAppStore((s) => s.favorites)
  const dayPlan = useAppStore((s) => s.dayPlan)
  const setSelected = useAppStore((s) => s.setSelected)

  const all = places as unknown as Place[]
  const favs = all.filter((p) => favorites.includes(p.id))

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[1100] flex items-center justify-center bg-[rgba(26,46,46,0.6)] p-7 backdrop-blur-sm" />
        <Dialog.Content className="scroll-themed fixed inset-0 z-[1100] m-auto flex max-h-[calc(100vh-60px)] max-w-[800px] flex-col overflow-y-auto rounded-lg bg-bg-card shadow-lg max-md:m-3 max-md:max-h-[calc(100vh-24px)]">
          <div className="sticky top-0 z-[5] flex items-center justify-between border-b border-[rgba(26,46,46,0.12)] bg-bg-card px-5 py-4">
            <Dialog.Title className="font-display text-[22px] font-semibold">
              ❤️ Saved places
            </Dialog.Title>
            <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(26,46,46,0.12)] bg-bg text-base">
              ×
            </Dialog.Close>
          </div>

          <div className="p-5">
            {favs.length === 0 ? (
              <div className="px-5 py-10 text-center text-ink-muted">
                <h3 className="mb-1.5 font-display text-lg text-ink">No saved places yet</h3>
                <p className="text-sm">Click any pin and tap 🤍 Save to add it here.</p>
              </div>
            ) : (
              <div className="grid gap-2">
                {favs.map((p) => {
                  const day = dayPlan[p.id]
                  return (
                    <div
                      key={p.id}
                      onClick={() => {
                        setSelected(p.id)
                        onOpenChange(false)
                      }}
                      className="flex cursor-pointer items-center gap-3 rounded-md border border-[rgba(26,46,46,0.12)] bg-bg px-3.5 py-3 transition-all hover:border-ink hover:bg-bg-card"
                    >
                      <span
                        className={clsx(
                          'h-3.5 w-3.5 flex-shrink-0 rounded-full border-2 border-white shadow-sm',
                          p.priority === 'must-do' && 'bg-red-brand',
                          p.priority === 'highly-rec' && 'bg-amber-brand',
                          p.priority === 'nice-to-have' && 'bg-jade-brand',
                        )}
                      />
                      <div className="flex-1">
                        <div className="text-sm font-semibold">
                          {p.name}
                          {day && (
                            <span className="ml-1.5 rounded-full bg-bg-dark px-2 py-0.5 text-[11px] text-white">
                              Day {day}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-ink-muted">
                          📍 {p.region} · {PRIORITY_LABELS[p.priority]}
                          {p.rating ? ` · ⭐ ${p.rating}` : ''}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
