'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useShip } from './ship-provider'
import { SwipeCard } from './swipe-card'
import { MatchModal } from './match-modal'
import { ArrowLeft, Users, MapPin, Wifi, Lock, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { User } from '@/lib/types'

export function BarScreen() {
  const { selectedBar, isInRoom, usersInRoom, enterRoom, exitRoom, likedUsers, passedUsers, setCurrentScreen } = useShip()
  const [showSwipe, setShowSwipe] = useState(false)
  const [matchedUser, setMatchedUser] = useState<User | null>(null)
  
  // Filter out users already swiped
  const availableUsers = usersInRoom.filter(
    u => !likedUsers.includes(u.id) && !passedUsers.includes(u.id)
  )

  if (!selectedBar) return null

  return (
    <div className="min-h-screen relative">
      {/* Header with bar info */}
      <motion.header
        className="relative h-48 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Image
          src={selectedBar.photo}
          alt={selectedBar.name}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background" />
        
        {/* Back button */}
        <button
          onClick={exitRoom}
          className="absolute top-4 left-4 w-10 h-10 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center z-10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Online indicator */}
        {isInRoom && (
          <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-2 z-10">
            <Wifi className="w-4 h-4 text-ship-online" />
            <span className="text-sm font-medium">Conectado</span>
          </div>
        )}
      </motion.header>

      {/* Bar info */}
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
                      <div
                        key={user.id}
                        className="w-8 h-8 rounded-full border-2 border-card overflow-hidden"
                      >
                        <Image
                          src={user.photo}
                          alt={user.name}
                          width={32}
                          height={32}
                          className="object-cover"
                        />
                      </div>
                    ))}
                    {usersInRoom.length > 4 && (
                      <div className="w-8 h-8 rounded-full border-2 border-card bg-secondary flex items-center justify-center text-xs font-medium">
                        +{usersInRoom.length - 4}
                      </div>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {usersInRoom.length} pessoas aqui
                  </span>
                </>
              ) : (
                <>
                  <div className="flex -space-x-2">
                    {[...Array(Math.min(4, usersInRoom.length))].map((_, i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full border-2 border-card bg-secondary flex items-center justify-center"
                      >
                        <UserRound className="w-4 h-4 text-muted-foreground" />
                      </div>
                    ))}
                    {usersInRoom.length > 4 && (
                      <div className="w-8 h-8 rounded-full border-2 border-card bg-secondary flex items-center justify-center text-xs font-medium">
                        +{usersInRoom.length - 4}
                      </div>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {usersInRoom.length} pessoas aqui
                  </span>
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
          /* Not in room - show locked preview */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Locked people preview */}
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
                <p className="text-center text-sm text-muted-foreground mt-3">
                  +{usersInRoom.length - 4} pessoas
                </p>
              )}
            </div>

            {/* Info message */}
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-4 flex gap-3">
              <Lock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Entre no Ship para ver quem está aqui</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Ao entrar, você também fica visível para outras pessoas neste bar.
                </p>
              </div>
            </div>

            {/* Enter room button */}
            <Button
              onClick={enterRoom}
              className="w-full h-14 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold text-lg rounded-xl"
            >
              <Users className="w-5 h-5 mr-2" />
              Entrar no Ship
            </Button>
          </motion.div>
        ) : !showSwipe ? (
          /* In room - show people */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* People list preview */}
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
                    <Image
                      src={user.photo}
                      alt={user.name}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-white font-semibold">{user.name}, {user.age}</p>
                      {user.isOnline && (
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

            {/* Start swipe button */}
            <Button
              onClick={() => setShowSwipe(true)}
              className="w-full h-14 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold text-lg rounded-xl"
              disabled={availableUsers.length === 0}
            >
              <Users className="w-5 h-5 mr-2" />
              Começar a dar match
            </Button>
            
            {availableUsers.length === 0 && (
              <p className="text-center text-sm text-muted-foreground mt-3">
                Você já viu todas as pessoas aqui
              </p>
            )}
          </motion.div>
        ) : (
          <SwipeCard
            users={availableUsers}
            onMatch={(user) => setMatchedUser(user)}
            onClose={() => setShowSwipe(false)}
          />
        )}
      </div>

      {/* Match modal */}
      <AnimatePresence>
        {matchedUser && (
          <MatchModal
            user={matchedUser}
            onClose={() => {
              setMatchedUser(null)
              setCurrentScreen('matches')
            }}
            onKeepSwiping={() => setMatchedUser(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
