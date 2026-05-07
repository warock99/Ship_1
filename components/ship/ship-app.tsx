'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { LoginScreen } from './login-screen'
import { RegisterScreen } from './register-screen'
import { HomeScreen } from './home-screen'
import { BarScreen } from './bar-screen'
import { MatchesScreen } from './matches-screen'
import { ProfileScreen } from './profile-screen'
import { SettingsScreen } from './settings-screen'
import { PrivacyScreen } from './privacy-screen'
import { NotificationsScreen } from './notifications-screen'

export function ShipApp() {
  const { currentScreen, isAuthenticated } = useShip()

  return (
    <div className="min-h-screen bg-background max-w-md mx-auto relative overflow-hidden">
      {/* Phone frame effect for desktop */}
      <div className="hidden md:block absolute inset-0 border-x border-border/30 pointer-events-none" />
      
      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.div
            key={currentScreen === 'register' ? 'register' : 'login'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {currentScreen === 'register' ? <RegisterScreen /> : <LoginScreen />}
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
            {currentScreen === 'matches' && <MatchesScreen />}
            {currentScreen === 'chat' && <MatchesScreen />}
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
