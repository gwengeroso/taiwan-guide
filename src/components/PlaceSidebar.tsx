import { useEffect, useMemo, useRef, useState } from 'react'
import clsx from 'clsx'
import places from '../data/places.json'
import { useAppStore } from '../store/useAppStore'
import type { Place } from '../lib/types'
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  bulletItems,
  googleMapsUrl,
  isOpenNow,
} from '../lib/utils'

export function PlaceSidebar() {
  const selectedId = useAppStore((s) => s.selectedId)
  const setSelected = useAppStore((s) => s.setSelected)
  const favorites = useAppStore((s) => s.favorites)
  const toggleFavorite = useAppStore((s) => s.toggleFavorite)
  const dayPlan = useAppStore((s) => s.dayPlan)
  const setDay = useAppStore((s) => s.setDay)
  const notes = useAppStore((s) => s.notes)
  const setNote = useAppStore((s) => s.setNote)
  const currency = useAppStore((s) => s.currency)
  const [showDayPicker, setShowDayPicker] = useState(false)
  const [savedFlash, setSavedFlash] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const place = useMemo<Place | null>(() => {
    if (!selectedId) return null
    const all = places as unknown as Place[]
    return all.find((p) => p.id === selectedId) || null
  }, [selectedId])

  useEffect(() => {
    setShowDayPicker(false)
  }, [selectedId])

  if (!place) {
    return (
      <aside className="sidebar-panel scroll-themed pointer-events-none absolute right-[-440px] top-0 z-[1000] flex h-full w-[420px] max-w-full flex-col overflow-y-auto bg-bg-card opacity-0 shadow-lg" />
    )
  }

  const isFav = favorites.includes(place.id)
  const dayNum = dayPlan[place.id]
  const note = notes[place.id] || ''
  const fee = currency === 'TWD' ? place.feeTwd || '—' : place.feePhp || '—'
  const openNow = isOpenNow(place.hours)
  const typeLabel = place.emojiCategory
    ? CATEGORY_LABELS[place.emojiCategory]
    : place.category === 'restaurant'
      ? '🍜 Restaurant'
      : '🏯 Attraction'

  const handleNoteChange = (v: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setNote(place.id, v)
      setSavedFlash(true)
      setTimeout(() => setSavedFlash(false), 1200)
    }, 500)
  }

  return (
    <aside
      className={clsx(
        'sidebar-panel scroll-themed pointer-events-auto absolute top-0 z-[1000] flex h-full w-[420px] max-w-full flex-col overflow-y-auto bg-bg-card shadow-lg',
        'right-0 max-md:w-full',
      )}
    >
      <div className="sidebar-content-anim">
        <button
          onClick={() => setSelected(null)}
          className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(26,46,46,0.12)] bg-white/95 text-lg text-ink backdrop-blur-md transition-colors hover:bg-white"
        >
          ×
        </button>

        {/* HERO */}
        <div className="border-b border-[rgba(26,46,46,0.12)] bg-gradient-to-b from-bg to-bg-card px-6 pb-5 pt-6">
          <div className="mb-3 flex flex-wrap gap-1.5">
            <Badge variant={`priority-${place.priority}`}>{PRIORITY_LABELS[place.priority]}</Badge>
            <Badge variant="region">{typeLabel}</Badge>
            <Badge variant="region">📍 {place.region}</Badge>
            {place.tag && <Badge variant="type">{place.tag}</Badge>}
          </div>

          <div className="mb-3 font-display text-[28px] font-semibold leading-tight tracking-tight text-ink">
            {place.name}
          </div>

          {place.rating != null && (
            <div className="mb-3.5 flex items-center gap-2.5 text-sm">
              <span className="font-semibold text-[#F4A261]">★★★★★ {place.rating}</span>
              <span className="text-[13px] text-ink-muted">
                {(place.ratingCount || 0).toLocaleString()} reviews
              </span>
            </div>
          )}

          {place.review && (
            <div className="review-snippet mb-4 rounded-r-md border-l-[3px] border-amber-brand bg-gradient-to-r from-amber-bg to-transparent py-2 pl-3.5 text-sm italic leading-relaxed text-ink-muted">
              {place.review}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <ActionBtn
              onClick={() => toggleFavorite(place.id)}
              className={isFav ? 'border-red-brand bg-red-bg text-red-brand' : ''}
            >
              {isFav ? '❤️ Saved' : '🤍 Save'}
            </ActionBtn>
            <ActionBtn onClick={() => setShowDayPicker((v) => !v)}>
              📅 {dayNum ? `Day ${dayNum}` : 'Add to day'}
            </ActionBtn>
            <a
              href={googleMapsUrl(place)}
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-2 flex items-center justify-center gap-1.5 rounded-md border border-bg-dark bg-bg-dark px-3 py-3 font-body text-[13px] font-semibold text-white transition-colors hover:border-[#0F1F1F] hover:bg-[#0F1F1F]"
            >
              📷 View photos & directions in Google Maps →
            </a>
          </div>

          {showDayPicker && (
            <div className="mt-2 grid grid-cols-6 gap-1 rounded-md border border-[rgba(26,46,46,0.12)] bg-bg p-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setDay(place.id, n)}
                  className={clsx(
                    'rounded-sm border px-1 py-1.5 text-center font-body text-[11px] font-semibold transition-all',
                    dayNum === n
                      ? 'border-bg-dark bg-bg-dark text-white'
                      : 'border-[rgba(26,46,46,0.12)] bg-white text-ink-muted hover:border-ink hover:text-ink',
                  )}
                >
                  Day {n}
                </button>
              ))}
              <button
                onClick={() => setDay(place.id, null)}
                className="rounded-sm border border-[rgba(26,46,46,0.12)] bg-white px-1 py-1.5 text-center font-body text-[11px] font-semibold text-red-brand transition-all hover:border-ink hover:text-ink"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* BODY */}
        <div className="px-6 pb-6 pt-5">
          <div className="mb-5 grid grid-cols-2 gap-2">
            <InfoCell label="⏱ Travel time" value={place.travelTime || '—'} />
            <InfoCell label="⏳ Duration" value={place.duration || '—'} />
            <InfoCell label="💰 Fee" value={fee} />
            <InfoCell
              label={`${place.io === 'Outdoor' ? '☀️' : place.io === 'Indoor' ? '🏠' : '🌤'} Type`}
              value={place.io || '—'}
            />
            <InfoCell full label="🚇 Transport" value={place.transport || '—'} />
            <InfoCell
              full
              label="🕐 Hours"
              value={
                <div className="text-xs leading-relaxed text-ink-muted">
                  {place.hours && place.hours.length ? (
                    <>
                      {place.hours.map((h, i) => (
                        <div key={i}>{h}</div>
                      ))}
                      {openNow === true && (
                        <div className="mt-1 font-semibold text-jade-brand">● Open now</div>
                      )}
                      {openNow === false && (
                        <div className="mt-1 font-semibold text-red-brand">● Closed now</div>
                      )}
                    </>
                  ) : (
                    'Hours not listed'
                  )}
                </div>
              }
            />
          </div>

          {place.bestTime && (
            <Section title="🌅 Best time to visit">
              <div>{place.bestTime}</div>
            </Section>
          )}

          {place.mustTry && (
            <Section title="✨ Must try / do">
              <BulletList text={place.mustTry} sep=" · " />
            </Section>
          )}

          {place.specialty && (
            <Section title="🍽 Specialty">
              <BulletList text={place.specialty} sep=" · " />
            </Section>
          )}

          {place.tip && (
            <div className="mb-3 rounded-md border border-[#F4D8B5] bg-gradient-to-br from-amber-bg to-[#FFF4E6] px-3.5 py-3 text-[13px] leading-snug text-[#7A4A00]">
              <strong className="text-amber-deep">💡 Budget tip:</strong> {place.tip}
            </div>
          )}

          {place.season && (
            <Section title="📅 Season note">
              <BulletList text={place.season} sep=" · " />
            </Section>
          )}

          {place.nearby && (
            <Section title="📍 Nearby">
              <BulletList text={place.nearby} sep="," />
            </Section>
          )}

          {place.notes && (
            <Section title="📝 Quick note">
              <em>{place.notes}</em>
            </Section>
          )}

          <div className="mb-4">
            <div className="mb-1.5 flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
              ✏️ My personal note
            </div>
            <textarea
              defaultValue={note}
              onChange={(e) => handleNoteChange(e.target.value)}
              placeholder="Add your own notes — 'go for sunset', 'ask about vegan menu'..."
              className="min-h-[70px] w-full resize-y rounded-md border border-[rgba(26,46,46,0.12)] bg-bg px-3 py-2.5 font-body text-[13px] text-ink transition-colors placeholder:text-ink-light focus:border-jade-brand focus:bg-white focus:outline-none"
            />
            <div
              className={clsx(
                'mt-1 text-[11px] font-medium text-jade-brand transition-opacity',
                savedFlash ? 'opacity-100' : 'opacity-0',
              )}
            >
              ✓ Saved
            </div>
          </div>

          <div className="mt-4 text-center text-[11px] text-ink-light">
            Place ID: {place.placeId || 'N/A'}
          </div>
        </div>
      </div>
    </aside>
  )
}

function Badge({
  variant,
  children,
}: {
  variant: 'priority-must-do' | 'priority-highly-rec' | 'priority-nice-to-have' | 'region' | 'type'
  children: React.ReactNode
}) {
  const styles: Record<string, string> = {
    'priority-must-do': 'bg-red-bg text-red-brand',
    'priority-highly-rec': 'bg-amber-bg text-amber-deep',
    'priority-nice-to-have': 'bg-jade-bg text-jade-deep',
    region: 'bg-bg text-ink-muted border border-[rgba(26,46,46,0.12)]',
    type: 'bg-bg-dark text-white',
  }
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide',
        styles[variant],
      )}
    >
      {children}
    </span>
  )
}

function ActionBtn({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex items-center justify-center gap-1.5 rounded-md border border-[rgba(26,46,46,0.12)] bg-bg px-3 py-2.5 font-body text-[13px] font-medium text-ink transition-all hover:border-ink hover:bg-bg-card',
        className,
      )}
    >
      {children}
    </button>
  )
}

function InfoCell({
  label,
  value,
  full,
}: {
  label: string
  value: React.ReactNode
  full?: boolean
}) {
  return (
    <div
      className={clsx(
        'rounded-md border border-[rgba(26,46,46,0.12)] bg-bg px-3 py-2.5',
        full && 'col-span-2',
      )}
    >
      <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-light">
        {label}
      </div>
      <div className="text-[13px] leading-tight text-ink">{value}</div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
        {title}
      </div>
      <div className="text-[13px] leading-relaxed text-ink-muted">{children}</div>
    </div>
  )
}

function BulletList({ text, sep }: { text: string; sep: string }) {
  const items = bulletItems(text, sep)
  if (items.length <= 1) {
    return <div>{text}</div>
  }
  return (
    <ul className="bullet-list">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}
