'use client'

import { motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { BottomNav } from './bottom-nav'
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  MapPin,
  Megaphone,
  Bell,
} from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

export function NotificationsScreen() {
  const { setCurrentScreen, settings, updateSettings } = useShip()

  const handleToggle = (key: keyof typeof settings.notifications) => {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    })
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <motion.header
        className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border/50 px-4 py-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('profile')}
            className="w-10 h-10 rounded-full bg-secondary/50 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Notificações</h1>
        </div>
      </motion.header>

      <div className="px-4 py-6 space-y-6">
        {/* Info banner */}
        <motion.div
          className="bg-accent/10 border border-accent/20 rounded-xl p-4 flex gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Bell className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Fique por dentro</p>
            <p className="text-xs text-muted-foreground mt-1">
              Receba alertas sobre matches, mensagens e bares próximos.
            </p>
          </div>
        </motion.div>

        {/* Atividade */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Atividade
          </h2>
          <div className="bg-card rounded-xl border border-border/50 divide-y divide-border/50">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Heart className="w-5 h-5 text-primary" />
                <div>
                  <Label htmlFor="matches" className="font-medium cursor-pointer">
                    Novos matches
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Quando alguém der match com você
                  </p>
                </div>
              </div>
              <Switch
                id="matches"
                checked={settings.notifications.matches}
                onCheckedChange={() => handleToggle('matches')}
              />
            </div>
            
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-accent" />
                <div>
                  <Label htmlFor="messages" className="font-medium cursor-pointer">
                    Mensagens
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Quando receber uma nova mensagem
                  </p>
                </div>
              </div>
              <Switch
                id="messages"
                checked={settings.notifications.messages}
                onCheckedChange={() => handleToggle('messages')}
              />
            </div>
          </div>
        </motion.section>

        {/* Descoberta */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Descoberta
          </h2>
          <div className="bg-card rounded-xl border border-border/50">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="nearby-bars" className="font-medium cursor-pointer">
                    Bares próximos
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Alertas de bares com muitas pessoas
                  </p>
                </div>
              </div>
              <Switch
                id="nearby-bars"
                checked={settings.notifications.nearbyBars}
                onCheckedChange={() => handleToggle('nearbyBars')}
              />
            </div>
          </div>
        </motion.section>

        {/* Marketing */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Promoções
          </h2>
          <div className="bg-card rounded-xl border border-border/50">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Megaphone className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="marketing" className="font-medium cursor-pointer">
                    Ofertas e novidades
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Promoções exclusivas do Ship
                  </p>
                </div>
              </div>
              <Switch
                id="marketing"
                checked={settings.notifications.marketing}
                onCheckedChange={() => handleToggle('marketing')}
              />
            </div>
          </div>
        </motion.section>
      </div>

      <BottomNav />
    </div>
  )
}
