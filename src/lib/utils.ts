import type { Place, Priority, RegionGroup, EmojiCategory } from './types'

export const PRIORITY_LABELS: Record<Priority, string> = {
  'must-do': '🔴 Must-do',
  'highly-rec': '🟡 Highly rec',
  'nice-to-have': '🟢 Nice to have',
}

export const REGION_LABELS: Record<RegionGroup, string> = {
  taipei: 'Taipei',
  'near-taipei': 'Near Taipei',
  'north-coast': 'North Coast',
  northeast: 'Northeast',
  central: 'Central',
  'south-far': 'South & Far',
}

export const EMOJI_MAP: Record<EmojiCategory, string> = {
  heritage: '🏯',
  nature: '⛰️',
  coast: '🌊',
  markets: '🛍️',
  'hot-springs': '♨️',
  modern: '🗼',
  food: '🍜',
}

export const CATEGORY_LABELS: Record<EmojiCategory, string> = {
  heritage: '🏯 Heritage',
  nature: '⛰️ Nature',
  coast: '🌊 Coast',
  markets: '🛍️ Market',
  'hot-springs': '♨️ Hot Spring',
  modern: '🗼 Modern',
  food: '🍜 Restaurant',
}

export function isOpenNow(hours?: string[]): boolean | null {
  if (!hours || hours.length === 0) return null
  const text = hours.join(' ').toLowerCase()
  if (text.includes('24 hours') || text.includes('open 24')) return true
  const now = new Date()
  const day = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][
    now.getDay()
  ]
  const minutes = now.getHours() * 60 + now.getMinutes()
  for (const line of hours) {
    const lower = line.toLowerCase()
    const matchesDay =
      lower.includes(day) ||
      lower.includes('mon–sun') ||
      lower.includes('mon-sun') ||
      lower.includes('daily') ||
      lower.includes('every day') ||
      (day === 'saturday' && lower.includes('sat')) ||
      (day === 'sunday' && lower.includes('sun'))
    if (!matchesDay) continue
    if (lower.includes('closed')) return false
    const m = line.match(
      /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*[–\-–to]+\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i,
    )
    if (m) {
      let sH = parseInt(m[1])
      const sM = parseInt(m[2] || '0')
      let eH = parseInt(m[4])
      const eM = parseInt(m[5] || '0')
      const sAP = (m[3] || m[6] || '').toLowerCase()
      const eAP = (m[6] || '').toLowerCase()
      if (sAP === 'pm' && sH < 12) sH += 12
      if (sAP === 'am' && sH === 12) sH = 0
      if (eAP === 'pm' && eH < 12) eH += 12
      if (eAP === 'am' && eH === 12) eH = 0
      const startMin = sH * 60 + sM
      let endMin = eH * 60 + eM
      if (endMin < startMin) endMin += 24 * 60
      const checkMin = minutes < startMin && minutes + 24 * 60 <= endMin ? minutes + 24 * 60 : minutes
      if (checkMin >= startMin && checkMin <= endMin) return true
    }
  }
  return false
}

export function isFree(place: Place): boolean {
  const fee = (place.feeTwd || '').toLowerCase()
  return fee.includes('free') && !fee.includes('not free')
}

export function bulletItems(text: string | undefined, separator: string): string[] {
  if (!text) return []
  return String(text)
    .split(separator)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function googleMapsUrl(place: Place): string {
  return place.placeId
    ? `https://www.google.com/maps/place/?q=place_id:${place.placeId}`
    : `https://www.google.com/maps/search/${encodeURIComponent(place.name + ' ' + place.region)}`
}
