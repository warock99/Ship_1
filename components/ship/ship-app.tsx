'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { LoginScreen } from './login-screen'
import { RegisterScreen } from './register-screen'
import { HomeScreen } from './home-screen'
import { BarScreen } from './bar-screen'
import { ShipsScreen } from './ships-screen'
import { ChatScreen } from './chat-screen'
import { ProfileScreen } from './profile-screen'
import { SettingsScreen } from './settings-screen'
import { PrivacyScreen } from './privacy-screen'
import { NotificationsScreen } from './notifications-screen'
import { BarOwnerScreen } from './bar-owner-screen'

export function ShipApp() {
  const { currentScreen, isAuthenticated, isBarOwner } = useShip()

  const unauthScreens = ['login', 'register', 'bar-register']
  const isUnauthenticated = !isAuthenticated || unauthScreens.includes(currentScreen)

  return (
    <div className="min-h-screen bg-background max-w-md mx-auto relative overflow-hidden">
      <div className="hidden md:block absolute inset-0 border-x border-border/30 pointer-events-none" />

      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.div
            key={currentScreen === 'register' ? 'register' : currentScreen === 'bar-register' ? 'bar-register' : 'login'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {currentScreen === 'register' && <RegisterScreen />}
            {currentScreen === 'bar-register' && <BarOwnerScreen />}
            {currentScreen !== 'register' && currentScreen !== 'bar-register' && <LoginScreen />}
          </motion.div>
        ) : isBarOwner ? (
          <motion.div
            key="bar-owner"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <BarOwnerScreen />
          </motion.div>
        ) : (
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {currentScreen === 'home' && <HomeScreen />}
            {currentScreen === 'bar' && <BarScreen />}
            {currentScreen === 'swipe' && <BarScreen />}
            {currentScreen === 'ships' && <ShipsScreen />}
            {currentScreen === 'chat' && <ChatScreen />}
            {currentScreen === 'profile' && <ProfileScreen />}
            {currentScreen === 'settings' && <SettingsScreen />}
            {currentScreen === 'privacy' && <PrivacyScreen />}
            {currentScreen === 'notifications' && <NotificationsScreen />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
