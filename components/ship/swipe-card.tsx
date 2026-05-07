'use client'

import { useState, useCallback } from 'react'
import { motion, useMotionValue, useTransform, AnimatePresence, type PanInfo } from 'framer-motion'
import Image from 'next/image'
import { useShip } from './ship-provider'
import type { User } from '@/lib/types'
import { Heart, X, RotateCcw, Sparkles, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

interface SwipeCardProps {
  users: User[]
  onMatch: (user: User) => void
  onClose: () => void
}

export function SwipeCard({ users, onMatch, onClose }: SwipeCardProps) {
  const { likeUser, passUser } = useShip()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [exitX, setExitX] = useState(0)

  const currentUser = users[currentIndex]
  const nextUser = users[currentIndex + 1]

  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-15, 15])
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0.5, 1, 1, 1, 0.5])
  
  // Action indicators
  const likeOpacity = useTransform(x, [0, 100], [0, 1])
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0])

  const handleDragEnd = useCallback((_: unknown, info: PanInfo) => {
    const threshold = 100
    
    if (info.offset.x > threshold) {
      // Liked
      setExitX(300)
      handleLike()
    } else if (info.offset.x < -threshold) {
      // Passed
      setExitX(-300)
      handlePass()
    }
  }, [currentIndex])

  const handleLike = () => {
    if (!currentUser) return
    
    const isMatch = likeUser(currentUser.id)
    if (isMatch) {
      onMatch(currentUser)
    } else {
      toast.success(`Você curtiu ${currentUser.name}!`)
    }
    
    setTimeout(() => {
      setExitX(0)
      setCurrentIndex(prev => prev + 1)
    }, 200)
  }

  const handlePass = () => {
    if (!currentUser) return
    
    passUser(currentUser.id)
    
    setTimeout(() => {
      setExitX(0)
      setCurrentIndex(prev => prev + 1)
    }, 200)
  }

  const handleButtonLike = () => {
    setExitX(300)
    handleLike()
  }

  const handleButtonPass = () => {
    setExitX(-300)
    handlePass()
  }

  if (currentIndex >= users.length) {
    return (
      <motion.div
        className="flex flex-col items-center justify-center py-20"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
          <Sparkles className="w-10 h-10 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Por enquanto é isso!</h3>
        <p className="text-muted-foreground text-center mb-6">
          Você já viu todas as pessoas neste local
        </p>
        <button
          onClick={onClose}
          className="px-6 py-3 bg-secondary rounded-xl text-foreground font-medium hover:bg-secondary/80 transition-colors"
        >
          Voltar ao bar
        </button>
      </motion.div>
    )
  }

  return (
    <div className="relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onClose}
          className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center hover:bg-secondary/80 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-sm text-muted-foreground">
          {currentIndex + 1} de {users.length}
        </span>
        <div className="w-10" />
      </div>

      {/* Cards stack */}
      <div className="relative h-[480px]">
        {/* Next card (background) */}
        {nextUser && (
          <div className="absolute inset-0 scale-95 opacity-50">
            <div className="w-full h-full rounded-3xl overflow-hidden bg-card">
              <Image
                src={nextUser.photo}
                alt={nextUser.name}
                fill
                className="object-cover"
              />
            </div>
          </div>
        )}

        {/* Current card */}
        <AnimatePresence mode="wait">
          {currentUser && (
            <motion.div
              key={currentUser.id}
              className="absolute inset-0 swipe-card cursor-grab active:cursor-grabbing"
              style={{ x, rotate, opacity }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={1}
              onDragEnd={handleDragEnd}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, x: 0 }}
              exit={{ x: exitX, opacity: 0, transition: { duration: 0.2 } }}
            >
              <div className="w-full h-full rounded-3xl overflow-hidden bg-card relative shadow-2xl">
                <Image
                  src={currentUser.photo}
                  alt={currentUser.name}
                  fill
                  className="object-cover pointer-events-none"
                />
                
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                {/* Like indicator */}
                <motion.div
                  className="absolute top-6 right-6 bg-ship-success text-white px-4 py-2 rounded-lg font-bold text-lg border-2 border-white rotate-12"
                  style={{ opacity: likeOpacity }}
                >
                  LIKE
                </motion.div>
                
                {/* Nope indicator */}
                <motion.div
                  className="absolute top-6 left-6 bg-destructive text-white px-4 py-2 rounded-lg font-bold text-lg border-2 border-white -rotate-12"
                  style={{ opacity: nopeOpacity }}
                >
                  NOPE
                </motion.div>

                {/* User info */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-end justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-white">
                        {currentUser.name}, {currentUser.age}
                      </h3>
                      {currentUser.isOnline && (
                        <div className="flex items-center gap-1 mt-1">
                          <span className="w-2 h-2 bg-ship-online rounded-full" />
                          <span className="text-sm text-white/80">Online agora</span>
                        </div>
                      )}
                      <p className="text-white/80 mt-2 line-clamp-2">{currentUser.bio}</p>
                    </div>
                  </div>

                  {/* Interests */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    {currentUser.interests.map((interest) => (
                      <span
                        key={interest}
                        className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm text-white"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-center gap-6 mt-6">
        <motion.button
          onClick={handleButtonPass}
          className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
          whileTap={{ scale: 0.9 }}
        >
          <X className="w-8 h-8 text-muted-foreground" />
        </motion.button>
        
        <motion.button
          onClick={() => {
            if (currentIndex > 0) {
              setCurrentIndex(prev => prev - 1)
            }
          }}
          className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
          whileTap={{ scale: 0.9 }}
          disabled={currentIndex === 0}
        >
          <RotateCcw className="w-5 h-5 text-muted-foreground" />
        </motion.button>
        
        <motion.button
          onClick={handleButtonLike}
          className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center shadow-lg shadow-primary/30 hover:scale-110 transition-transform"
          whileTap={{ scale: 0.9 }}
        >
          <Heart className="w-8 h-8 text-primary-foreground fill-primary-foreground" />
        </motion.button>
      </div>
    </div>
  )
}
