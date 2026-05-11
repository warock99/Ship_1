'use client'

import { motion } from 'framer-motion'
import { useShip } from './ship-provider'
import { useAppSettings } from '@/lib/theme-language-context'
import { BottomNav } from './bottom-nav'
import {
  ArrowLeft,
  Moon,
  Flower2,
  Globe,
  Trash2,
  Info,
} from 'lucide-react'
import { Label } from '@/components/ui/label'

export function SettingsScreen() {
  const { setCurrentScreen } = useShip()
  const { theme, setTheme, language, setLanguage, t } = useAppSettings()

  const s = t.settings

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
          <h1 className="text-xl font-bold">{s.title}</h1>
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
            {s.appearance}
          </h2>
          <div className="bg-card rounded-xl border border-border/50 divide-y divide-border/50">
            {/* Dark mode option */}
            <button
              onClick={() => setTheme('dark')}
              className="w-full flex items-center justify-between p-4 transition-colors hover:bg-secondary/30"
            >
              <div className="flex items-center gap-3">
                <Moon className="w-5 h-5 text-muted-foreground" />
                <Label className="font-medium cursor-pointer">{s.darkMode}</Label>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                theme === 'dark' ? 'border-primary bg-primary' : 'border-muted-foreground'
              }`}>
                {theme === 'dark' && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
              </div>
            </button>

            {/* Rose mode option */}
            <button
              onClick={() => setTheme('rose')}
              className="w-full flex items-center justify-between p-4 transition-colors hover:bg-secondary/30"
            >
              <div className="flex items-center gap-3">
                <Flower2 className="w-5 h-5 text-muted-foreground" />
                <Label className="font-medium cursor-pointer">{s.roseMode}</Label>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                theme === 'rose' ? 'border-primary bg-primary' : 'border-muted-foreground'
              }`}>
                {theme === 'rose' && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
              </div>
            </button>
          </div>
        </motion.section>

        {/* Idioma */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            {s.language}
          </h2>
          <div className="bg-card rounded-xl border border-border/50 divide-y divide-border/50">
            <button
              onClick={() => setLanguage('pt')}
              className="w-full flex items-center justify-between p-4 transition-colors hover:bg-secondary/30"
            >
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{s.portuguese}</span>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                language === 'pt' ? 'border-primary bg-primary' : 'border-muted-foreground'
              }`}>
                {language === 'pt' && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
              </div>
            </button>

            <button
              onClick={() => setLanguage('en')}
              className="w-full flex items-center justify-between p-4 transition-colors hover:bg-secondary/30"
            >
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{s.english}</span>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                language === 'en' ? 'border-primary bg-primary' : 'border-muted-foreground'
              }`}>
                {language === 'en' && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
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
            {s.account}
          </h2>
          <div className="bg-card rounded-xl border border-border/50 divide-y divide-border/50">
            <button className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{s.terms}</span>
              </div>
            </button>
            <button className="w-full flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{s.privacyPolicy}</span>
              </div>
            </button>
            <button className="w-full flex items-center justify-between p-4 text-destructive">
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5" />
                <span className="font-medium">{s.deleteAccount}</span>
              </div>
            </button>
          </div>
        </motion.section>

        <motion.div
          className="text-center pt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <p className="text-sm text-muted-foreground">{s.version}</p>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  )
}
