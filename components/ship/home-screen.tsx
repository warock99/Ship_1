'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { BarCard } from './bar-card'
import { BottomNav } from './bottom-nav'
import { Ship, MapPin, Search, SlidersHorizontal, LocateFixed, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'

export function HomeScreen() {
  const { barsWithDistance, locationCity, locationLoading, requestLocation } = useShip()
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list')

  const filteredBars = barsWithDistance.filter(
    (bar) =>
      bar.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bar.address.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen pb-20">
      <motion.header
        className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-border/50"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                <Ship className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold">Ship</h1>
                <button
                  onClick={requestLocation}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  {locationLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <MapPin className="w-3 h-3" />
                  )}
                  <span>{locationLoading ? 'Localizando...' : locationCity}</span>
                  {!locationLoading && <LocateFixed className="w-3 h-3 opacity-50" />}
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.div
                className="flex bg-secondary/50 rounded-lg p-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                    viewMode === 'list'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Lista
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                    viewMode === 'map'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Mapa
                </button>
              </motion.div>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar bares próximos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-secondary/50 border-border/50 h-10"
              />
            </div>
            <button className="w-10 h-10 bg-secondary/50 rounded-lg flex items-center justify-center hover:bg-secondary transition-colors">
              <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>
      </motion.header>

      <main className="px-4 py-4">
        {viewMode === 'list' ? (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Bares próximos</h2>
              <span className="text-sm text-muted-foreground">{filteredBars.length} encontrados</span>
            </div>

            <div className="space-y-3">
              {filteredBars.map((bar, index) => (
                <motion.div
                  key={bar.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <BarCard bar={bar} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            className="relative h-[calc(100vh-220px)] bg-secondary/30 rounded-2xl overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-secondary/50 to-muted/50">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="w-12 h-12 text-primary mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">Mapa interativo</p>
                  <p className="text-xs text-muted-foreground/70 mt-1">Em breve disponível</p>
                </div>
              </div>

              {filteredBars.map((bar, index) => (
                <motion.div
                  key={bar.id}
                  className="absolute"
                  style={{
                    left: `${20 + index * 15}%`,
                    top: `${25 + index * 12}%`,
                  }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                >
                  <div className="relative">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/30">
                      <span className="text-xs font-bold text-primary-foreground">{bar.usersOnline}</span>
                    </div>
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-primary" />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
