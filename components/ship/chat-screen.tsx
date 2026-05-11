'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useShip } from './ship-provider'
import { useAppSettings } from '@/lib/theme-language-context'
import { mockUsers } from '@/lib/mock-data'
import { ArrowLeft, Send, Phone, Video, MoreVertical, Heart, MessageCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { BottomNav } from './bottom-nav'

interface ChatScreenProps {
  matchId?: string
  onBack?: () => void
}

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop'

export function ChatScreen({ matchId: propMatchId, onBack }: ChatScreenProps) {
  const { matches, getMessagesForMatch, sendMessage, user, knownUsers, selectedMatchId, setSelectedMatchId, setCurrentScreen, settings } = useShip()
  const { showOnlineStatus } = settings.privacy
  const { t } = useAppSettings()
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const c = t.chat

  const activeMatchId = propMatchId ?? selectedMatchId
  const match = matches.find((m) => m.id === activeMatchId)
  const otherUserId = match?.users.find((id) => id !== user.id && id !== 'current-user')
  const otherUser = (otherUserId ? knownUsers[otherUserId] : undefined) ||
    mockUsers.find((u) => u.id === otherUserId)
  const messages = getMessagesForMatch(activeMatchId ?? '')

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleBack = () => {
    if (onBack) {
      onBack()
    } else {
      setSelectedMatchId(null)
      setCurrentScreen('ships')
    }
  }

  const handleSend = async () => {
    if (!newMessage.trim() || !activeMatchId || isSending) return
    const text = newMessage.trim()
    setNewMessage('')
    setIsSending(true)
    try {
      await sendMessage(activeMatchId, text)
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!activeMatchId) {
    return (
      <div className="min-h-screen pb-20">
        <motion.header
          className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-border/50"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">{c.title}</h1>
                <p className="text-xs text-muted-foreground">{c.yourConversations}</p>
              </div>
            </div>
          </div>
        </motion.header>

        <div className="flex flex-col items-center justify-center py-24 px-4">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
            <MessageCircle className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">{c.noConversation}</h3>
          <p className="text-muted-foreground text-center text-sm">{c.noConversationDesc}</p>
          <motion.button
            onClick={() => setCurrentScreen('ships')}
            className="mt-6 px-6 py-3 bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-xl font-semibold text-sm"
            whileTap={{ scale: 0.95 }}
          >
            {c.viewShips}
          </motion.button>
        </div>

        <BottomNav />
      </div>
    )
  }

  if (!match || !otherUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <MessageCircle className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground text-center text-sm mb-4">{c.loadError}</p>
        <button
          onClick={() => setCurrentScreen('ships')}
          className="px-5 py-2.5 bg-secondary rounded-xl text-sm font-medium"
        >
          {c.back}
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <motion.header
        className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-border/50"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            onClick={handleBack}
            className="w-10 h-10 rounded-full bg-secondary/50 flex items-center justify-center hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 flex-1">
            <div className="relative">
              <div className="w-11 h-11 rounded-full overflow-hidden">
                <Image
                  src={otherUser.photo || DEFAULT_PHOTO}
                  alt={otherUser.name}
                  width={44}
                  height={44}
                  className="object-cover"
                />
              </div>
              {showOnlineStatus && otherUser.isOnline && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-ship-online border-2 border-background rounded-full" />
              )}
            </div>
            <div>
              <h2 className="font-semibold">{otherUser.name}</h2>
              <p className="text-xs text-muted-foreground">
                {showOnlineStatus ? (otherUser.isOnline ? c.onlineNow : c.offline) : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button className="w-10 h-10 rounded-full hover:bg-secondary/50 flex items-center justify-center transition-colors">
              <Phone className="w-5 h-5 text-muted-foreground" />
            </button>
            <button className="w-10 h-10 rounded-full hover:bg-secondary/50 flex items-center justify-center transition-colors">
              <Video className="w-5 h-5 text-muted-foreground" />
            </button>
            <button className="w-10 h-10 rounded-full hover:bg-secondary/50 flex items-center justify-center transition-colors">
              <MoreVertical className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </motion.header>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-28">
        <motion.div
          className="flex flex-col items-center justify-center py-6 mb-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex -space-x-4 mb-3">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary">
              <Image src={user.photo || DEFAULT_PHOTO} alt={user.name} width={64} height={64} className="object-cover" />
            </div>
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-accent">
              <Image src={otherUser.photo || DEFAULT_PHOTO} alt={otherUser.name} width={64} height={64} className="object-cover" />
            </div>
          </div>
          <div className="flex items-center gap-1 text-primary">
            <Heart className="w-4 h-4 fill-primary" />
            <span className="text-sm font-medium">
              {c.shipOn} {new Date(match.createdAt).toLocaleDateString('pt-BR')}
            </span>
          </div>
        </motion.div>

        <AnimatePresence initial={false}>
          {messages.map((message, index) => {
            const isOwn = message.senderId === user.id || message.senderId === 'current-user'
            const showAvatar =
              !isOwn && (index === 0 || messages[index - 1]?.senderId === user.id || messages[index - 1]?.senderId === 'current-user')

            return (
              <motion.div
                key={message.id}
                className={`flex gap-2 mb-3 ${isOwn ? 'justify-end' : 'justify-start'}`}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                {!isOwn && (
                  <div className="w-8 h-8 flex-shrink-0">
                    {showAvatar && (
                      <div className="w-8 h-8 rounded-full overflow-hidden">
                        <Image
                          src={otherUser.photo || DEFAULT_PHOTO}
                          alt={otherUser.name}
                          width={32}
                          height={32}
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                    isOwn
                      ? 'bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-br-md'
                      : 'bg-secondary text-foreground rounded-bl-md'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <p className={`text-[10px] mt-1 ${isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                    {new Date(message.createdAt).toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      <motion.div
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-background/80 backdrop-blur-lg border-t border-border/50 px-4 py-3 z-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Input
              placeholder={c.placeholder}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="bg-secondary/50 border-border/50 h-11 pr-12"
            />
          </div>
          <motion.button
            onClick={handleSend}
            disabled={!newMessage.trim() || isSending}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
              newMessage.trim() && !isSending
                ? 'bg-gradient-to-r from-primary to-accent text-primary-foreground'
                : 'bg-secondary text-muted-foreground'
            }`}
            whileTap={{ scale: 0.9 }}
          >
            <Send className={`w-5 h-5 ${isSending ? 'opacity-50' : ''}`} />
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
