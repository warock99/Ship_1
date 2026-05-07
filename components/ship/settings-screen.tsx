'use client'

import { motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { BottomNav } from './bottom-nav'
import {
  ArrowLeft,
  Moon,
  Globe,
  Trash2,
  Info,
  ChevronRight,
} from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

export function SettingsScreen() {
  const { setCurrentScreen } = useShip()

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
          <h1 className="text-xl font-bold">Configurações</h1>
        </div>
      </motion.header>

      <div className="px-4 py-6 space-y-6">
        {/* Aparência */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Aparência
          </h2>
          <div className="bg-card rounded-xl border border-border/50 divide-y divide-border/50">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Moon className="w-5 h-5 text-muted-foreground" />
                <Label htmlFor="dark-mode" className="font-medium cursor-pointer">
                  Modo escuro
                </Label>
              </div>
              <Switch id="dark-mode" defaultChecked />
            </div>
          </div>
        </motion.section>

        {/* Idioma */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Idioma
          </h2>
          <div className="bg-card rounded-xl border border-border/50">
            <button className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">Idioma do app</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Português</span>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </button>
          </div>
        </motion.section>

        {/* Conta */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Conta
          </h2>
          <div className="bg-card rounded-xl border border-border/50 divide-y divide-border/50">
            <button className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">Termos de uso</span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
            <button className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">Política de privacidade</span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
            <button className="w-full flex items-center justify-between p-4 text-destructive">
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5" />
                <span className="font-medium">Excluir conta</span>
              </div>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.section>

        {/* Version */}
        <motion.div
          className="text-center pt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <p className="text-sm text-muted-foreground">Ship v1.0.0</p>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  )
}
