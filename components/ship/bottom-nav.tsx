'use client'

import { motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { useAppSettings } from '@/lib/theme-language-context'
import { Home, User } from 'lucide-react'
import { ShipHeartLogo } from './ship-heart-logo'

type NavScreen = 'home' | 'ships' | 'profile'

function NavIcon({ screen, isActive }: { screen: NavScreen; isActive: boolean }) {
  if (screen === 'home') return <Home className={`w-6 h-6 ${isActive ? 'fill-primary/20' : ''}`} />
  if (screen === 'ships') return (
    <div className={isActive ? 'opacity-100' : 'opacity-50'}>
      <ShipHeartLogo size={24} />
    </div>
  )
  return <User className={`w-6 h-6 ${isActive ? 'fill-primary/20' : ''}`} />
}

export function BottomNav() {
  const { currentScreen, setCurrentScreen, matches, user } = useShip()
  const { t } = useAppSettings()

  const navItems: { label: string; screen: NavScreen }[] = [
    { label: t.nav.bars, screen: 'home' },
    { label: t.nav.ships, screen: 'ships' },
    { label: t.nav.profile, screen: 'profile' },
  ]

  const unreadCount = matches.filter(
    (m) => m.lastMessage && !m.lastMessage.read &&
      m.lastMessage.senderId !== user.id &&
      m.lastMessage.senderId !== 'current-user'
  ).length

  return (
    <motion.nav
      className="fixed bottom-0 left-0 right-0 z-30 bg-background/80 backdrop-blur-lg border-t border-border/50"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex items-center justify-around px-4 py-2 max-w-md mx-auto">
        {navItems.map(({ label, screen }) => {
          const isActive = currentScreen === screen
          const showBadge = screen === 'ships' && unreadCount > 0

          return (
            <motion.button
              key={screen}
              onClick={() => setCurrentScreen(screen)}
              className={`relative flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
              whileTap={{ scale: 0.9 }}
            >
              <div className="relative">
                <NavIcon screen={screen} isActive={isActive} />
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

      <div className="h-safe-area-inset-bottom bg-background" />
    </motion.nav>
  )
}
