import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { FilterBar } from './components/FilterBar'
import { MapView } from './components/MapView'
import { PlaceSidebar } from './components/PlaceSidebar'
import { DayPlanModal } from './components/DayPlanModal'
import { FavoritesModal } from './components/FavoritesModal'
import { Legend } from './components/Legend'
import { Notice } from './components/Notice'
import places from './data/places.json'
import { useAppStore } from './store/useAppStore'

function App() {
  const [favOpen, setFavOpen] = useState(false)
  const [planOpen, setPlanOpen] = useState(false)
  const showNotice = useAppStore((s) => s.showNotice)

  useEffect(() => {
    const t = setTimeout(() => {
      showNotice(`✨ ${(places as unknown[]).length} places loaded! Click any pin to start planning.`)
    }, 600)
    return () => clearTimeout(t)
  }, [showNotice])

  return (
    <div className="flex h-screen flex-col">
      <Header
        onOpenFavorites={() => setFavOpen(true)}
        onOpenDayPlan={() => setPlanOpen(true)}
      />
      <FilterBar />
      <main className="relative flex-1 overflow-hidden">
        <MapView />
        <Legend />
        <Notice />
        <PlaceSidebar />
      </main>

      <DayPlanModal open={planOpen} onOpenChange={setPlanOpen} />
      <FavoritesModal open={favOpen} onOpenChange={setFavOpen} />
    </div>
  )
}

export default App
