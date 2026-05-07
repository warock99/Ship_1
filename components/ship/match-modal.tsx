'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import type { User } from '@/lib/types'
import { Heart, MessageCircle, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useShip } from './ship-provider'

interface MatchModalProps {
  user: User
  onClose: () => void
  onKeepSwiping: () => void
}

export function MatchModal({ user, onClose, onKeepSwiping }: MatchModalProps) {
  const { user: currentUser } = useShip()

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-background/95 backdrop-blur-lg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />

      {/* Content */}
      <motion.div
        className="relative z-10 w-full max-w-sm"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      >
        {/* Sparkles animation */}
        <motion.div
          className="absolute -top-10 left-1/2 -translate-x-1/2"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <div className="w-20 h-20 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center">
            <Heart className="w-10 h-10 text-primary-foreground fill-primary-foreground" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.div
          className="text-center mt-8 mb-8"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            É um Match!
          </h2>
          <p className="text-muted-foreground mt-2">
            Você e {user.name} curtiram um ao outro
          </p>
        </motion.div>

        {/* Avatars */}
        <motion.div
          className="flex items-center justify-center gap-4 mb-8"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <motion.div
            className="relative"
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
          >
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-primary">
              <Image
                src={currentUser.photo}
                alt={currentUser.name}
                width={112}
                height={112}
                className="object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            className="relative z-10"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6, type: 'spring' }}
          >
            <Sparkles className="w-8 h-8 text-accent" />
          </motion.div>

          <motion.div
            className="relative"
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
          >
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-accent">
              <Image
                src={user.photo}
                alt={user.name}
                width={112}
                height={112}
                className="object-cover"
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Actions */}
        <motion.div
          className="space-y-3"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Button
            onClick={onClose}
            className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Enviar mensagem
          </Button>
          
          <Button
            variant="outline"
            onClick={onKeepSwiping}
            className="w-full h-12 border-border/50 text-foreground hover:bg-secondary"
          >
            Continuar vendo pessoas
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
