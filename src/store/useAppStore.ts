import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Currency, Priority, QuickFilter, RegionGroup } from '../lib/types'

interface FilterState {
  type: 'all' | 'attraction' | 'restaurant'
  priorities: Priority[]
  regions: RegionGroup[]
  quick: QuickFilter[]
  search: string
}

interface AppState {
  filters: FilterState
  selectedId: string | null
  favorites: string[]
  notes: Record<string, string>
  dayPlan: Record<string, number>
  currency: Currency
  notice: { msg: string; key: number } | null

  setSelected: (id: string | null) => void
  setSearch: (s: string) => void
  setType: (t: FilterState['type']) => void
  togglePriority: (p: Priority) => void
  toggleRegion: (r: RegionGroup) => void
  toggleQuick: (q: QuickFilter) => void
  toggleFavorite: (id: string) => void
  setDay: (id: string, day: number | null) => void
  setNote: (id: string, note: string) => void
  setCurrency: (c: Currency) => void
  setFilters: (partial: Partial<FilterState>) => void
  showNotice: (msg: string) => void
}

const ALL_PRIORITIES: Priority[] = ['must-do', 'highly-rec', 'nice-to-have']
const ALL_REGIONS: RegionGroup[] = [
  'taipei',
  'near-taipei',
  'north-coast',
  'northeast',
  'central',
  'south-far',
]

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      filters: {
        type: 'all',
        priorities: [...ALL_PRIORITIES],
        regions: [...ALL_REGIONS],
        quick: [],
        search: '',
      },
      selectedId: null,
      favorites: [],
      notes: {},
      dayPlan: {},
      currency: 'PHP',
      notice: null,

      setSelected: (id) => set({ selectedId: id }),
      setSearch: (s) => set((st) => ({ filters: { ...st.filters, search: s } })),
      setType: (t) => set((st) => ({ filters: { ...st.filters, type: t } })),
      togglePriority: (p) =>
        set((st) => {
          const has = st.filters.priorities.includes(p)
          return {
            filters: {
              ...st.filters,
              priorities: has
                ? st.filters.priorities.filter((x) => x !== p)
                : [...st.filters.priorities, p],
            },
          }
        }),
      toggleRegion: (r) =>
        set((st) => {
          const has = st.filters.regions.includes(r)
          return {
            filters: {
              ...st.filters,
              regions: has
                ? st.filters.regions.filter((x) => x !== r)
                : [...st.filters.regions, r],
            },
          }
        }),
      toggleQuick: (q) =>
        set((st) => {
          const has = st.filters.quick.includes(q)
          return {
            filters: {
              ...st.filters,
              quick: has ? st.filters.quick.filter((x) => x !== q) : [...st.filters.quick, q],
            },
          }
        }),
      toggleFavorite: (id) => {
        const has = get().favorites.includes(id)
        set((st) => ({
          favorites: has ? st.favorites.filter((x) => x !== id) : [...st.favorites, id],
        }))
        get().showNotice(has ? 'Removed from saved' : '❤️ Saved!')
      },
      setDay: (id, day) => {
        set((st) => {
          const next = { ...st.dayPlan }
          if (day == null || day === 0) delete next[id]
          else next[id] = day
          return { dayPlan: next }
        })
        get().showNotice(day == null || day === 0 ? 'Removed from day plan' : `📅 Added to Day ${day}!`)
      },
      setNote: (id, note) =>
        set((st) => {
          const next = { ...st.notes }
          if (note.trim()) next[id] = note
          else delete next[id]
          return { notes: next }
        }),
      setCurrency: (c) => set({ currency: c }),
      setFilters: (partial) => set((st) => ({ filters: { ...st.filters, ...partial } })),
      showNotice: (msg) => set({ notice: { msg, key: Date.now() } }),
    }),
    {
      name: 'tw-trip-state',
      partialize: (st) => ({
        favorites: st.favorites,
        notes: st.notes,
        dayPlan: st.dayPlan,
        currency: st.currency,
      }),
    },
  ),
)
