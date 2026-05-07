'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useShip } from './ship-provider'
import { Eye, EyeOff, Mail, Lock, User, Store, AlertCircle } from 'lucide-react'
import { ShipHeartLogo } from './ship-heart-logo'

export function LoginScreen() {
  const { login, loginAsBar, setCurrentScreen } = useShip()
  const [mode, setMode] = useState<'person' | 'bar'>('person')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      if (mode === 'bar') {
        await loginAsBar(email, password)
      } else {
        await login(email, password)
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao entrar.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-accent/10 pointer-events-none" />

      <motion.div
        className="absolute top-20 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-20 -right-20 w-64 h-64 bg-accent/10 rounded-full blur-3xl"
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-sm"
      >
        <motion.div
          className="flex flex-col items-center mb-8"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-primary/25">
            <ShipHeartLogo size={44} />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Ship
          </h1>
          <p className="text-muted-foreground mt-2 text-center text-sm">
            Encontre pessoas no mesmo bar que você
          </p>
        </motion.div>

        <motion.div
          className="flex bg-secondary/60 rounded-2xl p-1 mb-7"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button
            type="button"
            onClick={() => { setMode('person'); setError('') }}
            className={`relative flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
              mode === 'person' ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {mode === 'person' && (
              <motion.div
                layoutId="mode-bg"
                className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-xl shadow-lg shadow-primary/25"
              />
            )}
            <User className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Sou Pessoa</span>
          </button>
          <button
            type="button"
            onClick={() => { setMode('bar'); setError('') }}
            className={`relative flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
              mode === 'bar' ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {mode === 'bar' && (
              <motion.div
                layoutId="mode-bg"
                className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-xl shadow-lg shadow-primary/25"
              />
            )}
            <Store className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Sou Bar</span>
          </button>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.p
            key={mode}
            className="text-center text-xs text-muted-foreground mb-5"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
          >
            {mode === 'person'
              ? 'Entre para encontrar pessoas nos bares ao redor'
              : 'Cadastre seu bar e atraia mais clientes'}
          </motion.p>
        </AnimatePresence>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/30 mb-4"
            >
              <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
              <p className="text-sm text-destructive">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.form
          onSubmit={handleSubmit}
          className="space-y-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="space-y-2">
            <Label htmlFor="email" className="text-foreground">E-mail</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder={mode === 'bar' ? 'contato@meubar.com' : 'seu@email.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 bg-secondary/50 border-border/50 focus:border-primary h-12"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-foreground">Senha</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 bg-secondary/50 border-border/50 focus:border-primary h-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity text-primary-foreground font-semibold text-base"
            disabled={isLoading}
          >
            {isLoading ? (
              <motion.div
                className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
            ) : mode === 'bar' ? (
              'Entrar como Bar'
            ) : (
              'Entrar'
            )}
          </Button>
        </motion.form>

        <motion.div
          className="mt-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {mode === 'person' ? (
            <p className="text-muted-foreground text-sm">
              Não tem uma conta?{' '}
              <button
                onClick={() => setCurrentScreen('register')}
                className="text-primary hover:text-primary/80 font-semibold transition-colors"
              >
                Criar conta
              </button>
            </p>
          ) : (
            <p className="text-muted-foreground text-sm">
              Ainda não cadastrou seu bar?{' '}
              <button
                onClick={() => setCurrentScreen('bar-register')}
                className="text-primary hover:text-primary/80 font-semibold transition-colors"
              >
                Cadastrar agora
              </button>
            </p>
          )}
        </motion.div>
      </motion.div>
    </div>
  )
}
