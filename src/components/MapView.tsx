import { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import 'leaflet.markercluster'
import places from '../data/places.json'
import taiwanSvgRaw from '../data/taiwan.svg?raw'
import { useAppStore } from '../store/useAppStore'
import type { Place } from '../lib/types'
import { EMOJI_MAP, isFree, isOpenNow } from '../lib/utils'

const TEARDROP_PATH = 'M 16 40 C 5 27 0 21 0 13 A 16 16 0 1 1 32 13 C 32 21 27 27 16 40 Z'

const REGION_LABELS = [
  { name: 'TAIPEI', latlng: [25.1, 121.55] as [number, number], cls: 'rl-major' },
  { name: 'TAICHUNG', latlng: [24.2, 120.65] as [number, number], cls: 'rl-major' },
  { name: 'TAINAN', latlng: [23.0, 120.2] as [number, number], cls: 'rl-major' },
  { name: 'KAOHSIUNG', latlng: [22.65, 120.3] as [number, number], cls: 'rl-major' },
  { name: 'HUALIEN', latlng: [23.95, 121.6] as [number, number], cls: 'rl-minor' },
  { name: 'PENGHU', latlng: [23.55, 119.58] as [number, number], cls: 'rl-minor' },
]

function makeIcon(place: Place, isFav: boolean, dayNum: number | undefined): L.DivIcon {
  const emoji = (place.emojiCategory && EMOJI_MAP[place.emojiCategory]) || '📍'
  const isFood = place.emojiCategory === 'food'
  const colorClass = isFood ? 'pin-food' : `pin-${place.priority}`
  let html = `<div class="pin-marker ${colorClass}">`
  html += `<svg class="pin-teardrop" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg"><path d="${TEARDROP_PATH}"/></svg>`
  html += `<div class="pin-emoji">${emoji}</div>`
  if (isFav) html += `<div class="pin-fav-indicator">❤️</div>`
  if (dayNum) html += `<div class="pin-day-badge">${dayNum}</div>`
  html += `</div>`
  return L.divIcon({
    html,
    className: 'pin-icon-wrap',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -36],
  })
}

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null)
  const markersRef = useRef<Record<string, L.Marker>>({})

  const filters = useAppStore((s) => s.filters)
  const favorites = useAppStore((s) => s.favorites)
  const dayPlan = useAppStore((s) => s.dayPlan)
  const selectedId = useAppStore((s) => s.selectedId)
  const setSelected = useAppStore((s) => s.setSelected)

  const filteredPlaces = useMemo(() => {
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
    })
  }, [filters, favorites])

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [23.7, 121.0],
      zoom: 7,
      zoomControl: false,
      preferCanvas: true,
    })
    L.control.zoom({ position: 'topright' }).addTo(map)

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
      opacity: 0.55,
    }).addTo(map)

    // Taiwan SVG overlay
    const taiwanSvgEl = new DOMParser()
      .parseFromString(taiwanSvgRaw, 'image/svg+xml')
      .documentElement as unknown as SVGElement
    L.svgOverlay(taiwanSvgEl, [
      [21.83, 119.4],
      [25.32, 122.06],
    ], {
      opacity: 0.72,
      interactive: false,
      className: 'taiwan-svg-overlay',
      attribution: 'Boundaries © Ministry of the Interior, Taiwan',
    }).addTo(map)

    // Region labels
    REGION_LABELS.forEach(({ name, latlng, cls }) => {
      L.marker(latlng, {
        icon: L.divIcon({
          className: `region-label ${cls}`,
          html: `<span>${name}</span>`,
          iconSize: [80, 14],
          iconAnchor: [40, 7],
        }),
        interactive: false,
        keyboard: false,
      }).addTo(map)
    })

    // Cluster
    const cluster = L.markerClusterGroup({
      chunkedLoading: true,
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
    })
    map.addLayer(cluster)

    mapRef.current = map
    clusterRef.current = cluster

    return () => {
      map.remove()
      mapRef.current = null
      clusterRef.current = null
    }
  }, [])

  // Rebuild markers on filter or fav/day change
  useEffect(() => {
    const cluster = clusterRef.current
    if (!cluster) return
    cluster.clearLayers()
    markersRef.current = {}

    filteredPlaces.forEach((p) => {
      const isFav = favorites.includes(p.id)
      const dayNum = dayPlan[p.id]
      const marker = L.marker([p.lat, p.lng], { icon: makeIcon(p, isFav, dayNum) })
      const stars = p.rating ? `<span class="star">★</span> ${p.rating}` : ''
      marker.bindTooltip(
        `<div class="tooltip-name">${p.name}</div>` +
          `<div class="tooltip-meta">${stars} ${p.region}</div>`,
        { className: 'pin-tooltip', direction: 'top', offset: [0, -8] },
      )
      marker.on('click', () => setSelected(p.id))
      cluster.addLayer(marker)
      markersRef.current[p.id] = marker
    })
  }, [filteredPlaces, favorites, dayPlan, setSelected])

  // Pan to selected
  useEffect(() => {
    if (!selectedId || !mapRef.current) return
    const all = places as unknown as Place[]
    const p = all.find((x) => x.id === selectedId)
    if (!p) return
    mapRef.current.flyTo([p.lat, p.lng], Math.max(mapRef.current.getZoom(), 13), {
      duration: 0.6,
    })
  }, [selectedId])

  return <div id="map" ref={containerRef} />
}
