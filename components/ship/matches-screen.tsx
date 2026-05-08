'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useShip } from './ship-provider'
import { ChatScreen } from './chat-screen'
import { BottomNav } from './bottom-nav'
import { mockUsers } from '@/lib/mock-data'
import { MessageCircle, Heart, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop'

export function MatchesScreen() {
  const { matches, setCurrentScreen, setSelectedMatchId: setProviderMatchId, user, knownUsers } = useShip()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null)

  // Get user data for each match
  const matchesWithUsers = matches.map(match => {
    const otherUserId = match.users.find(id => id !== user.id && id !== 'current-user')
    const otherUser =
      (otherUserId ? knownUsers[otherUserId] : undefined) ||
      mockUsers.find(u => u.id === otherUserId)
    if (otherUser && !otherUser.photo) {
      return { ...match, otherUser: { ...otherUser, photo: DEFAULT_PHOTO } }
    }
    return { ...match, otherUser }
  }).filter(m => m.otherUser)

  const filteredMatches = matchesWithUsers.filter(m =>
    m.otherUser?.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleOpenChat = (matchId: string) => {
    setProviderMatchId(matchId)
    setSelectedMatchId(matchId)
  }

  const handleBack = () => {
    setProviderMatchId(null)
    setSelectedMatchId(null)
  }

  if (selectedMatchId) {
    return (
      <ChatScreen
        matchId={selectedMatchId}
        onBack={handleBack}
      />
    )
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <motion.header
        className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-border/50"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary-foreground fill-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Matches</h1>
              <p className="text-xs text-muted-foreground">{matches.length} conexões</p>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar matches..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-secondary/50 border-border/50 h-10"
            />
          </div>
        </div>
      </motion.header>

      {/* Content */}
      <main className="px-4 py-4">
        {/* New Matches */}
        {filteredMatches.length > 0 && (
          <motion.div
            className="mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-sm font-semibold text-muted-foreground mb-3">
              NOVOS MATCHES
            </h2>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
              {filteredMatches.slice(0, 5).map((match, index) => (
                <motion.button
                  key={match.id}
                  onClick={() => handleOpenChat(match.id)}
                  className="flex-shrink-0 group"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary p-0.5">
                      <div className="w-full h-full rounded-full overflow-hidden">
                        <Image
                          src={match.otherUser!.photo}
                          alt={match.otherUser!.name}
                          width={80}
                          height={80}
                          className="object-cover"
                        />
                      </div>
                    </div>
                    {match.otherUser!.isOnline && (
                      <span className="absolute bottom-1 right-1 w-4 h-4 bg-ship-online border-2 border-background rounded-full" />
                    )}
                  </div>
                  <p className="text-xs text-center mt-2 truncate w-20">
                    {match.otherUser!.name.split(' ')[0]}
                  </p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Messages */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground mb-3">
            MENSAGENS
          </h2>

          <AnimatePresence>
            {filteredMatches.length > 0 ? (
              <div className="space-y-2">
                {filteredMatches.map((match, index) => (
                  <motion.button
                    key={match.id}
                    onClick={() => handleOpenChat(match.id)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-card border border-border/50 hover:border-primary/30 transition-all"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full overflow-hidden">
                        <Image
                          src={match.otherUser!.photo}
                          alt={match.otherUser!.name}
                          width={56}
                          height={56}
                          className="object-cover"
                        />
                      </div>
                      {match.otherUser!.isOnline && (
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-ship-online border-2 border-card rounded-full" />
                      )}
                    </div>

                    <div className="flex-1 text-left">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{match.otherUser!.name}</h3>
                        {match.lastMessage && (
                          <span className="text-xs text-muted-foreground">
                            {new Date(match.lastMessage.createdAt).toLocaleTimeString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        )}
                      </div>
                      {match.lastMessage ? (
                        <p className={`text-sm truncate ${
                          !match.lastMessage.read && match.lastMessage.senderId !== 'current-user'
                            ? 'text-foreground font-medium'
                            : 'text-muted-foreground'
                        }`}>
                          {match.lastMessage.senderId === 'current-user' && 'Você: '}
                          {match.lastMessage.content}
                        </p>
                      ) : (
                        <p className="text-sm text-primary">
                          Diga olá para {match.otherUser!.name.split(' ')[0]}!
                        </p>
                      )}
                    </div>

                    {match.lastMessage && !match.lastMessage.read && match.lastMessage.senderId !== 'current-user' && (
                      <span className="w-3 h-3 bg-primary rounded-full" />
                    )}
                  </motion.button>
                ))}
              </div>
            ) : (
              <motion.div
                className="flex flex-col items-center justify-center py-16"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
                  <MessageCircle className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Nenhum match ainda</h3>
                <p className="text-muted-foreground text-center text-sm">
                  Entre em um bar e comece a dar matches!
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      <BottomNav />
    </div>
  )
}
