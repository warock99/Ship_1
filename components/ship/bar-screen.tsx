'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useShip } from './ship-provider'
import { SwipeCard } from './swipe-card'
import { MatchModal } from './match-modal'
import { ArrowLeft, Users, MapPin, Wifi, Lock, UserRound, AlertTriangle, Navigation, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { User } from '@/lib/types'

const GEOFENCE_RADIUS_M = 300

function haversineM(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function BarScreen() {
  const {
    selectedBar,
    isInRoom,
    usersInRoom,
    enterRoom,
    exitRoom,
    likedUsers,
    passedUsers,
    setCurrentScreen,
    userLocation,
    requestLocation,
    settings,
  } = useShip()
  const { showOnlineStatus, showAge, showDistance } = settings.privacy

  const [showSwipe, setShowSwipe] = useState(false)
  const [matchedUser, setMatchedUser] = useState<User | null>(null)
  const [geoError, setGeoError] = useState<'no-location' | 'too-far' | null>(null)

  const availableUsers = usersInRoom.filter(
    (u) => !likedUsers.includes(u.id) && !passedUsers.includes(u.id)
  )

  const distanceToBar = useMemo(() => {
    if (!userLocation || !selectedBar?.coordinates) return null
    return haversineM(
      userLocation.lat,
      userLocation.lng,
      selectedBar.coordinates.lat,
      selectedBar.coordinates.lng
    )
  }, [userLocation, selectedBar])

  const isNearBar = distanceToBar !== null && distanceToBar <= GEOFENCE_RADIUS_M

  const handleEnterRoom = () => {
    if (!userLocation) {
      setGeoError('no-location')
      requestLocation()
      return
    }
    if (distanceToBar !== null && distanceToBar > GEOFENCE_RADIUS_M) {
      setGeoError('too-far')
      return
    }
    setGeoError(null)
    enterRoom()
  }

  const handleEnterAnyway = () => {
    setGeoError(null)
    enterRoom()
  }

  if (!selectedBar) return null

  return (
    <div className="min-h-screen relative">
      {/* Header with bar photo */}
      <motion.header className="relative h-48 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Image src={selectedBar.photo} alt={selectedBar.name} fill className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background" />

        <button
          onClick={() => setCurrentScreen('home')}
          className="absolute top-4 left-4 w-10 h-10 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center z-10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {isInRoom && (
          <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-2 z-10">
            <Wifi className="w-4 h-4 text-ship-online" />
            <span className="text-sm font-medium">Conectado</span>
          </div>
        )}

        {/* Distance badge */}
        {showDistance && distanceToBar !== null && !isInRoom && (
          <div className={`absolute bottom-16 right-4 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1.5 z-10 ${
            isNearBar ? 'bg-ship-online/80' : 'bg-background/80'
          }`}>
            <Navigation className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">
              {distanceToBar < 1000
                ? `${Math.round(distanceToBar)}m`
                : `${(distanceToBar / 1000).toFixed(1)}km`}
            </span>
          </div>
        )}
      </motion.header>

      {/* Bar info card */}
      <motion.div
        className="px-4 -mt-12 relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="bg-card rounded-2xl p-4 border border-border/50">
          <h1 className="text-2xl font-bold mb-1">{selectedBar.name}</h1>
          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
            <MapPin className="w-4 h-4" />
            <span>{selectedBar.address}</span>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border/50">
            <div className="flex items-center gap-2">
              {isInRoom ? (
                <>
                  <div className="flex -space-x-2">
                    {usersInRoom.slice(0, 4).map((user) => (
                      <div key={user.id} className="w-8 h-8 rounded-full border-2 border-card overflow-hidden">
                        <Image src={user.photo} alt={user.name} width={32} height={32} className="object-cover" />
                      </div>
                    ))}
                    {usersInRoom.length > 4 && (
                      <div className="w-8 h-8 rounded-full border-2 border-card bg-secondary flex items-center justify-center text-xs font-medium">
                        +{usersInRoom.length - 4}
                      </div>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">{usersInRoom.length} pessoas aqui</span>
                </>
              ) : (
                <>
                  <div className="flex -space-x-2">
                    {[...Array(Math.min(4, usersInRoom.length))].map((_, i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-card bg-secondary flex items-center justify-center">
                        <UserRound className="w-4 h-4 text-muted-foreground" />
                      </div>
                    ))}
                    {usersInRoom.length > 4 && (
                      <div className="w-8 h-8 rounded-full border-2 border-card bg-secondary flex items-center justify-center text-xs font-medium">
                        +{usersInRoom.length - 4}
                      </div>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">{usersInRoom.length} pessoas aqui</span>
                </>
              )}
            </div>
            {isInRoom && (
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-ship-online rounded-full animate-pulse" />
                <span className="text-xs text-ship-online font-medium">Online</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Main content */}
      <div className="px-4 py-6">
        {!isInRoom ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            {/* Locked preview */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-3">Pessoas no local</h2>
              <div className="grid grid-cols-2 gap-3">
                {[...Array(Math.min(4, usersInRoom.length))].map((_, index) => (
                  <motion.div
                    key={index}
                    className="relative aspect-[3/4] rounded-xl overflow-hidden bg-secondary"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
                      <div className="w-16 h-16 rounded-full bg-background/50 flex items-center justify-center mb-2">
                        <Lock className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-medium">Oculto</p>
                    </div>
                  </motion.div>
                ))}
              </div>
              {usersInRoom.length > 4 && (
                <p className="text-center text-sm text-muted-foreground mt-3">+{usersInRoom.length - 4} pessoas</p>
              )}
            </div>

            <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-4 flex gap-3">
              <Lock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Entre no bar para ver quem está aqui</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Você precisa estar a menos de {GEOFENCE_RADIUS_M}m do bar.
                </p>
              </div>
            </div>

            {/* Geo error feedback */}
            <AnimatePresence>
              {geoError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-4 rounded-xl border p-4 flex flex-col gap-3"
                  style={{
                    background: geoError === 'too-far' ? 'oklch(0.55 0.22 25 / 0.1)' : 'oklch(0.7 0.2 30 / 0.1)',
                    borderColor: geoError === 'too-far' ? 'oklch(0.55 0.22 25 / 0.3)' : 'oklch(0.7 0.2 30 / 0.3)',
                  }}
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <div>
                      {geoError === 'no-location' ? (
                        <>
                          <p className="text-sm font-semibold">Localização necessária</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Permita o acesso à sua localização para verificar se você está no bar.
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-semibold">Você está longe do bar</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Você está a {Math.round(distanceToBar!)}m — precisa estar a menos de {GEOFENCE_RADIUS_M}m para entrar.
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={handleEnterAnyway}
                    className="w-full py-2 rounded-lg border border-border/50 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                  >
                    Entrar mesmo assim (modo demo)
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <Button
              onClick={handleEnterRoom}
              className={`w-full h-14 text-primary-foreground font-semibold text-lg rounded-xl transition-all ${
                isNearBar || !userLocation
                  ? 'bg-gradient-to-r from-primary to-accent hover:opacity-90'
                  : 'bg-secondary text-foreground hover:bg-secondary/80'
              }`}
            >
              {!userLocation ? (
                <>
                  <Navigation className="w-5 h-5 mr-2" />
                  Verificar localização
                </>
              ) : isNearBar ? (
                <>
                  <Users className="w-5 h-5 mr-2" />
                  Entrar no bar ✓
                </>
              ) : (
                <>
                  <MapPin className="w-5 h-5 mr-2" />
                  Muito longe do bar
                </>
              )}
            </Button>
          </motion.div>
        ) : !showSwipe ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-3">Pessoas no local</h2>
              <div className="grid grid-cols-2 gap-3">
                {usersInRoom.slice(0, 4).map((user, index) => (
                  <motion.div
                    key={user.id}
                    className="relative aspect-[3/4] rounded-xl overflow-hidden"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <Image src={user.photo} alt={user.name} fill className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-white font-semibold">{user.name}{showAge ? `, ${user.age}` : ''}</p>
                      {showOnlineStatus && user.isOnline && (
                        <div className="flex items-center gap-1 mt-1">
                          <span className="w-2 h-2 bg-ship-online rounded-full" />
                          <span className="text-xs text-white/80">Online agora</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <Button
              onClick={() => setShowSwipe(true)}
              className="w-full h-14 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold text-lg rounded-xl"
              disabled={availableUsers.length === 0}
            >
              <Users className="w-5 h-5 mr-2" />
              Começar a shipar
            </Button>

            {availableUsers.length === 0 && (
              <p className="text-center text-sm text-muted-foreground mt-3">Você já viu todas as pessoas aqui</p>
            )}

            <button
              onClick={exitRoom}
              className="w-full mt-4 h-11 flex items-center justify-center gap-2 rounded-xl border border-border/50 text-sm text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sair do bar
            </button>
          </motion.div>
        ) : (
          <SwipeCard
            users={availableUsers}
            onMatch={(user) => setMatchedUser(user)}
            onClose={() => setShowSwipe(false)}
          />
        )}
      </div>

      <AnimatePresence>
        {matchedUser && (
          <MatchModal
            user={matchedUser}
            onClose={() => {
              setMatchedUser(null)
              setCurrentScreen('ships')
            }}
            onKeepSwiping={() => setMatchedUser(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
