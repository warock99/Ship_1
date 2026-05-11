'use client'

import { useState, useEffect } from 'react'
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
  BellOff,
  CheckCircle2,
} from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { requestNotificationPermission, getNotificationPermission } from '@/lib/notifications'

export function NotificationsScreen() {
  const { setCurrentScreen, settings, updateSettings } = useShip()
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default')
  const [requesting, setRequesting] = useState(false)

  useEffect(() => {
    setPermission(getNotificationPermission())
  }, [])

  const handleToggle = (key: keyof typeof settings.notifications) => {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    })
  }

  const handleEnableNotifications = async () => {
    setRequesting(true)
    const granted = await requestNotificationPermission()
    setPermission(granted ? 'granted' : 'denied')
    setRequesting(false)
  }

  return (
    <div className="min-h-screen pb-20">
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
        {/* Permission banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {permission === 'granted' ? (
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Notificações ativadas</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Você receberá alertas de matches e mensagens mesmo com o app em segundo plano.
                </p>
              </div>
            </div>
          ) : permission === 'denied' ? (
            <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex gap-3">
              <BellOff className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Notificações bloqueadas</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Para receber alertas, vá até as configurações do navegador e permita notificações para este site.
                </p>
              </div>
            </div>
          ) : permission === 'unsupported' ? (
            <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 flex gap-3">
              <Bell className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Fique por dentro</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Receba alertas sobre matches, mensagens e bares próximos.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex gap-3">
                <Bell className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Ativar notificações</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Permita notificações para ser avisado de matches e mensagens em tempo real.
                  </p>
                </div>
              </div>
              <Button
                onClick={handleEnableNotifications}
                disabled={requesting}
                className="w-full h-10 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold text-sm"
              >
                {requesting ? 'Aguardando permissão…' : 'Permitir notificações'}
              </Button>
            </div>
          )}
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
                disabled={permission !== 'granted'}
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
                disabled={permission !== 'granted'}
              />
            </div>
          </div>
          {permission !== 'granted' && (
            <p className="text-xs text-muted-foreground mt-2 px-1">
              Ative as notificações acima para habilitar esses alertas.
            </p>
          )}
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
                disabled={permission !== 'granted'}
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
                disabled={permission !== 'granted'}
              />
            </div>
          </div>
        </motion.section>
      </div>

      <BottomNav />
    </div>
  )
}
