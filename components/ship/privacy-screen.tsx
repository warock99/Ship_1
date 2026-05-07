'use client'

import { motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { BottomNav } from './bottom-nav'
import {
  ArrowLeft,
  Eye,
  MapPin,
  Calendar,
  Users,
  Lock,
} from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

export function PrivacyScreen() {
  const { setCurrentScreen, settings, updateSettings } = useShip()

  const handleToggle = (key: keyof typeof settings.privacy) => {
    updateSettings({
      privacy: {
        ...settings.privacy,
        [key]: !settings.privacy[key],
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
          <h1 className="text-xl font-bold">Privacidade</h1>
        </div>
      </motion.header>

      <div className="px-4 py-6 space-y-6">
        {/* Info banner */}
        <motion.div
          className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Lock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Sua privacidade importa</p>
            <p className="text-xs text-muted-foreground mt-1">
              Controle quais informações são visíveis para outros usuários no Ship.
            </p>
          </div>
        </motion.div>

        {/* Visibilidade */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Visibilidade do perfil
          </h2>
          <div className="bg-card rounded-xl border border-border/50 divide-y divide-border/50">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="online-status" className="font-medium cursor-pointer">
                    Mostrar status online
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Outros veem quando você está online
                  </p>
                </div>
              </div>
              <Switch
                id="online-status"
                checked={settings.privacy.showOnlineStatus}
                onCheckedChange={() => handleToggle('showOnlineStatus')}
              />
            </div>
            
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="distance" className="font-medium cursor-pointer">
                    Mostrar distância
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Exibir distância até você no perfil
                  </p>
                </div>
              </div>
              <Switch
                id="distance"
                checked={settings.privacy.showDistance}
                onCheckedChange={() => handleToggle('showDistance')}
              />
            </div>

            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="age" className="font-medium cursor-pointer">
                    Mostrar idade
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Exibir sua idade no perfil
                  </p>
                </div>
              </div>
              <Switch
                id="age"
                checked={settings.privacy.showAge}
                onCheckedChange={() => handleToggle('showAge')}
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
                <Users className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="discoverable" className="font-medium cursor-pointer">
                    Aparecer no Ship
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Outros podem ver você nos bares
                  </p>
                </div>
              </div>
              <Switch id="discoverable" defaultChecked />
            </div>
          </div>
        </motion.section>
      </div>

      <BottomNav />
    </div>
  )
}
