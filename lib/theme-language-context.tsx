'use client'

import { createContext, useContext, useState, useEffect, type ReactNode, type CSSProperties } from 'react'
import { translations, type Language, type Translations } from './i18n'

export type Theme = 'dark' | 'rose'

interface ThemeLanguageContextType {
  theme: Theme
  setTheme: (t: Theme) => void
  language: Language
  setLanguage: (l: Language) => void
  t: Translations
}

const ThemeLanguageContext = createContext<ThemeLanguageContextType | null>(null)

export function useAppSettings() {
  const ctx = useContext(ThemeLanguageContext)
  if (!ctx) throw new Error('useAppSettings must be used within ThemeLanguageProvider')
  return ctx
}

// Actual ship dark theme variables from app/globals.css
const DARK_VARS: CSSProperties = {
  ['--background' as string]: 'oklch(0.1 0.01 280)',
  ['--foreground' as string]: 'oklch(0.98 0 0)',
  ['--card' as string]: 'oklch(0.15 0.01 280)',
  ['--card-foreground' as string]: 'oklch(0.98 0 0)',
  ['--popover' as string]: 'oklch(0.15 0.01 280)',
  ['--popover-foreground' as string]: 'oklch(0.98 0 0)',
  ['--primary' as string]: 'oklch(0.65 0.25 350)',
  ['--primary-foreground' as string]: 'oklch(0.98 0 0)',
  ['--secondary' as string]: 'oklch(0.2 0.02 280)',
  ['--secondary-foreground' as string]: 'oklch(0.98 0 0)',
  ['--muted' as string]: 'oklch(0.25 0.01 280)',
  ['--muted-foreground' as string]: 'oklch(0.65 0 0)',
  ['--accent' as string]: 'oklch(0.7 0.2 30)',
  ['--accent-foreground' as string]: 'oklch(0.98 0 0)',
  ['--destructive' as string]: 'oklch(0.55 0.22 25)',
  ['--destructive-foreground' as string]: 'oklch(0.98 0 0)',
  ['--border' as string]: 'oklch(0.25 0.01 280)',
  ['--input' as string]: 'oklch(0.2 0.01 280)',
  ['--ring' as string]: 'oklch(0.65 0.25 350)',
  ['--ship-pink' as string]: 'oklch(0.65 0.25 350)',
  ['--ship-coral' as string]: 'oklch(0.7 0.2 30)',
  ['--ship-online' as string]: 'oklch(0.7 0.22 145)',
}

// Rose theme — dark rose/burgundy background with vibrant pink accents
const ROSE_VARS: CSSProperties = {
  ['--background' as string]: 'oklch(0.18 0.06 350)',
  ['--foreground' as string]: 'oklch(0.97 0.01 350)',
  ['--card' as string]: 'oklch(0.22 0.07 350)',
  ['--card-foreground' as string]: 'oklch(0.97 0.01 350)',
  ['--popover' as string]: 'oklch(0.22 0.07 350)',
  ['--popover-foreground' as string]: 'oklch(0.97 0.01 350)',
  ['--primary' as string]: 'oklch(0.75 0.26 350)',
  ['--primary-foreground' as string]: 'oklch(0.10 0.03 350)',
  ['--secondary' as string]: 'oklch(0.28 0.08 350)',
  ['--secondary-foreground' as string]: 'oklch(0.97 0.01 350)',
  ['--muted' as string]: 'oklch(0.28 0.08 350)',
  ['--muted-foreground' as string]: 'oklch(0.72 0.06 350)',
  ['--accent' as string]: 'oklch(0.65 0.22 320)',
  ['--accent-foreground' as string]: 'oklch(0.10 0.03 350)',
  ['--destructive' as string]: 'oklch(0.55 0.22 25)',
  ['--destructive-foreground' as string]: 'oklch(0.97 0 0)',
  ['--border' as string]: 'oklch(0.32 0.09 350)',
  ['--input' as string]: 'oklch(0.32 0.09 350)',
  ['--ring' as string]: 'oklch(0.75 0.26 350)',
  ['--ship-pink' as string]: 'oklch(0.75 0.26 350)',
  ['--ship-coral' as string]: 'oklch(0.65 0.22 320)',
  ['--ship-online' as string]: 'oklch(0.7 0.22 145)',
}

export function ThemeLanguageProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark')
  const [language, setLanguageState] = useState<Language>('pt')

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('ship_theme') as Theme | null
      const savedLang = localStorage.getItem('ship_language') as Language | null
      if (savedTheme === 'dark' || savedTheme === 'rose') setThemeState(savedTheme)
      if (savedLang === 'pt' || savedLang === 'en') setLanguageState(savedLang)
    } catch {}
  }, [])

  useEffect(() => {
    try { localStorage.setItem('ship_theme', theme) } catch {}
  }, [theme])

  useEffect(() => {
    try { localStorage.setItem('ship_language', language) } catch {}
  }, [language])

  return (
    <ThemeLanguageContext.Provider value={{
      theme,
      setTheme: setThemeState,
      language,
      setLanguage: setLanguageState,
      t: translations[language] as Translations,
    }}>
      <div
        className="min-h-screen bg-background text-foreground"
        style={theme === 'dark' ? DARK_VARS : ROSE_VARS}
      >
        {children}
      </div>
    </ThemeLanguageContext.Provider>
  )
}
