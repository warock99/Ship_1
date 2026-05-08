'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { BarCard } from './bar-card'
import { BottomNav } from './bottom-nav'
import { MapPin, Search, SlidersHorizontal, LocateFixed, Loader2, Navigation } from 'lucide-react'
import { ShipHeartLogo } from './ship-heart-logo'
import { Input } from '@/components/ui/input'

export function HomeScreen() {
  const { barsWithDistance, locationCity, locationLoading, requestLocation, userLocation, isInRoom, currentBar, exitRoom, setCurrentScreen } = useShip()
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list')

  const filteredBars = barsWithDistance.filter(
    (bar) =>
      bar.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bar.address.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const hasLocation = !!userLocation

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
                <ShipHeartLogo size={26} />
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

      {isInRoom && currentBar && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-3 rounded-2xl bg-gradient-to-r from-primary/15 to-accent/15 border border-primary/25 px-4 py-3 flex items-center gap-3"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-ship-online animate-pulse flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{currentBar.name}</p>
            <p className="text-xs text-muted-foreground">Você está conectado neste bar</p>
          </div>
          <button
            onClick={() => setCurrentScreen('bar')}
            className="text-xs font-semibold text-primary px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors flex-shrink-0"
          >
            Voltar
          </button>
          <button
            onClick={exitRoom}
            className="text-xs font-semibold text-muted-foreground px-3 py-1.5 rounded-lg hover:bg-secondary/80 transition-colors flex-shrink-0"
          >
            Sair
          </button>
        </motion.div>
      )}

      <main className="px-4 py-4">
        {viewMode === 'list' ? (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            {hasLocation && (
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">
                  {`Bares em ${locationCity.split(',')[0]}`}
                </h2>
                <span className="text-sm text-muted-foreground">{filteredBars.length} encontrados</span>
              </div>
            )}

            {/* No location granted */}
            {!hasLocation && !locationLoading && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center py-12 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Navigation className="w-8 h-8 text-primary" />
                </div>
                <p className="text-base font-semibold mb-1">Localização necessária</p>
                <p className="text-sm text-muted-foreground mb-5">
                  Ative a localização para ver os bares da sua cidade.
                </p>
                <button
                  onClick={requestLocation}
                  className="px-6 py-3 bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Ativar localização
                </button>
              </motion.div>
            )}

            {/* City filtering active but no bars found */}
            {hasLocation && filteredBars.length === 0 && !searchQuery && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center py-12 text-center"
              >
                <MapPin className="w-12 h-12 text-muted-foreground/30 mb-3" />
                <p className="text-base font-semibold text-muted-foreground">
                  Nenhum bar encontrado em {locationCity.split(',')[0]}
                </p>
                <p className="text-sm text-muted-foreground/70 mt-1">
                  Ainda não há bares cadastrados na sua cidade.
                </p>
              </motion.div>
            )}

            {/* Search returned nothing */}
            {filteredBars.length === 0 && searchQuery && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center py-12 text-center"
              >
                <Search className="w-12 h-12 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">Nenhum bar encontrado para "{searchQuery}"</p>
              </motion.div>
            )}

            {hasLocation && (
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
            )}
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
