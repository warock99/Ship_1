'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useShip } from './ship-provider'
import { mockUsers } from '@/lib/mock-data'
import { ArrowLeft, Send, Phone, Video, MoreVertical, Heart } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface ChatScreenProps {
  matchId: string
  onBack: () => void
}

export function ChatScreen({ matchId, onBack }: ChatScreenProps) {
  const { matches, getMessagesForMatch, sendMessage, user } = useShip()
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const match = matches.find(m => m.id === matchId)
  const otherUserId = match?.users.find(id => id !== 'current-user')
  const otherUser = mockUsers.find(u => u.id === otherUserId)
  const messages = getMessagesForMatch(matchId)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!newMessage.trim()) return
    sendMessage(matchId, newMessage.trim())
    setNewMessage('')
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!match || !otherUser) return null

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <motion.header
        className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-border/50"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-secondary/50 flex items-center justify-center hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 flex-1">
            <div className="relative">
              <div className="w-11 h-11 rounded-full overflow-hidden">
                <Image
                  src={otherUser.photo}
                  alt={otherUser.name}
                  width={44}
                  height={44}
                  className="object-cover"
                />
              </div>
              {otherUser.isOnline && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-ship-online border-2 border-background rounded-full" />
              )}
            </div>
            <div>
              <h2 className="font-semibold">{otherUser.name}</h2>
              <p className="text-xs text-muted-foreground">
                {otherUser.isOnline ? 'Online agora' : 'Offline'}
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

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {/* Match indicator */}
        <motion.div
          className="flex flex-col items-center justify-center py-6 mb-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex -space-x-4 mb-3">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary">
              <Image
                src={user.photo}
                alt={user.name}
                width={64}
                height={64}
                className="object-cover"
              />
            </div>
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-accent">
              <Image
                src={otherUser.photo}
                alt={otherUser.name}
                width={64}
                height={64}
                className="object-cover"
              />
            </div>
          </div>
          <div className="flex items-center gap-1 text-primary">
            <Heart className="w-4 h-4 fill-primary" />
            <span className="text-sm font-medium">
              Vocês deram match em {new Date(match.createdAt).toLocaleDateString('pt-BR')}
            </span>
          </div>
        </motion.div>

        {/* Messages list */}
        <AnimatePresence initial={false}>
          {messages.map((message, index) => {
            const isOwn = message.senderId === 'current-user'
            const showAvatar = !isOwn && (index === 0 || messages[index - 1]?.senderId === 'current-user')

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
                          src={otherUser.photo}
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
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <motion.div
        className="sticky bottom-0 bg-background/80 backdrop-blur-lg border-t border-border/50 px-4 py-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Input
              placeholder="Digite uma mensagem..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="bg-secondary/50 border-border/50 h-11 pr-12"
            />
          </div>
          <motion.button
            onClick={handleSend}
            disabled={!newMessage.trim()}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
              newMessage.trim()
                ? 'bg-gradient-to-r from-primary to-accent text-primary-foreground'
                : 'bg-secondary text-muted-foreground'
            }`}
            whileTap={{ scale: 0.9 }}
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>
        
        {/* Safe area */}
        <div className="h-safe-area-inset-bottom" />
      </motion.div>
    </div>
  )
}
