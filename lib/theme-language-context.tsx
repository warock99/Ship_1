'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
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
    const html = document.documentElement
    if (theme === 'dark') {
      html.classList.add('dark')
      html.classList.remove('rose')
    } else {
      html.classList.remove('dark')
      html.classList.add('rose')
    }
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
      {children}
    </ThemeLanguageContext.Provider>
  )
}
