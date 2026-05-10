export type Priority = 'must-do' | 'highly-rec' | 'nice-to-have'
export type Category = 'attraction' | 'restaurant'
export type RegionGroup =
  | 'taipei'
  | 'near-taipei'
  | 'north-coast'
  | 'northeast'
  | 'central'
  | 'south-far'
export type EmojiCategory =
  | 'heritage'
  | 'nature'
  | 'coast'
  | 'markets'
  | 'hot-springs'
  | 'modern'
  | 'food'
export type IO = 'Indoor' | 'Outdoor' | 'Mix' | 'Mix (theme + water)' | ''

export interface Place {
  id: string
  name: string
  category: Category
  priority: Priority
  region: string
  regionGroup: RegionGroup
  lat: number
  lng: number
  rating?: number
  ratingCount?: number
  placeId?: string
  address?: string
  hours?: string[]
  review?: string
  travelTime?: string
  transport?: string
  feeTwd?: string
  feePhp?: string
  bestTime?: string
  duration?: string
  mustTry?: string
  specialty?: string
  nearby?: string
  io?: IO
  tip?: string
  season?: string
  crowd?: string
  notes?: string
  emojiCategory?: EmojiCategory
  tag?: string
}

export type Currency = 'TWD' | 'PHP'
export type QuickFilter = 'open-now' | 'free-only' | 'indoor-only' | 'favorites'
