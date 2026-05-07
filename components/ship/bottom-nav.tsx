'use client'

import { motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { Home, MessageCircle, User, Heart } from 'lucide-react'

const navItems = [
  { icon: Home, label: 'Início', screen: 'home' as const },
  { icon: Heart, label: 'Matches', screen: 'matches' as const },
  { icon: MessageCircle, label: 'Chat', screen: 'matches' as const },
  { icon: User, label: 'Perfil', screen: 'profile' as const },
]

export function BottomNav() {
  const { currentScreen, setCurrentScreen, matches } = useShip()
  
  // Count unread messages
  const unreadCount = matches.filter(m => m.lastMessage && !m.lastMessage.read && m.lastMessage.senderId !== 'current-user').length

  return (
    <motion.nav
      className="fixed bottom-0 left-0 right-0 z-30 bg-background/80 backdrop-blur-lg border-t border-border/50"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex items-center justify-around px-4 py-2 max-w-md mx-auto">
        {navItems.map(({ icon: Icon, label, screen }) => {
          const isActive = currentScreen === screen || 
            (screen === 'matches' && currentScreen === 'chat')
          const showBadge = screen === 'matches' && unreadCount > 0

          return (
            <motion.button
              key={label}
              onClick={() => setCurrentScreen(screen)}
              className={`relative flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all ${
                isActive 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              whileTap={{ scale: 0.9 }}
            >
              <div className="relative">
                <Icon className={`w-6 h-6 ${isActive ? 'fill-primary/20' : ''}`} />
                {showBadge && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full text-[10px] font-bold flex items-center justify-center text-primary-foreground"
                  >
                    {unreadCount}
                  </motion.span>
                )}
              </div>
              <span className="text-xs font-medium">{label}</span>
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full"
                />
              )}
            </motion.button>
          )
        })}
      </div>
      
      {/* Safe area padding for iOS */}
      <div className="h-safe-area-inset-bottom bg-background" />
    </motion.nav>
  )
}
