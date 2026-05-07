'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useShip } from './ship-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Store,
  MapPin,
  Users,
  ToggleLeft,
  ToggleRight,
  LogOut,
  Plus,
  CheckCircle,
  Clock,
  Star,
  Camera,
  Phone,
  FileText,
  ChevronRight,
  Anchor,
} from 'lucide-react'

interface BarData {
  name: string
  address: string
  description: string
  capacity: string
  phone: string
  category: string
}

const CATEGORIES = ['Bar', 'Balada', 'Pub', 'Lounge', 'Cervejaria', 'Rooftop', 'Restaurante-Bar']

export function BarOwnerScreen() {
  const { logout, barOwnerBar, registerBar, toggleBarOpen } = useShip()
  const [view, setView] = useState<'dashboard' | 'register'>(barOwnerBar ? 'dashboard' : 'register')
  const [isLoading, setIsLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState<BarData>({
    name: '',
    address: '',
    description: '',
    capacity: '',
    phone: '',
    category: 'Bar',
  })

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    await new Promise((r) => setTimeout(r, 1200))
    registerBar(form)
    setIsLoading(false)
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      setView('dashboard')
    }, 1500)
  }

  const set = (field: keyof BarData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }))

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header
        className="sticky top-0 z-20 bg-background/90 backdrop-blur-lg border-b border-border/50"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="px-4 py-4 flex items-center justify-between max-w-md mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
              <Store className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Painel do Bar</h1>
              <p className="text-xs text-muted-foreground">
                {barOwnerBar ? barOwnerBar.name : 'Área do Proprietário'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-secondary/50"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </motion.header>

      <div className="max-w-md mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {/* ── DASHBOARD ── */}
          {view === 'dashboard' && barOwnerBar && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="space-y-5"
            >
              {/* Status card */}
              <div className="rounded-2xl bg-card border border-border/50 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold">{barOwnerBar.name}</h2>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {barOwnerBar.address}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      barOwnerBar.isOpen
                        ? 'bg-ship-online/20 text-ship-online'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {barOwnerBar.isOpen ? 'Aberto' : 'Fechado'}
                  </span>
                </div>

                {/* Toggle open/close */}
                <button
                  onClick={toggleBarOpen}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                    barOwnerBar.isOpen
                      ? 'border-ship-online/40 bg-ship-online/10 hover:bg-ship-online/20'
                      : 'border-border/50 bg-secondary/30 hover:bg-secondary/50'
                  }`}
                >
                  <span className="font-semibold text-sm">
                    {barOwnerBar.isOpen ? 'Bar está aberto para ships' : 'Abrir bar para ships'}
                  </span>
                  {barOwnerBar.isOpen ? (
                    <ToggleRight className="w-8 h-8 text-ship-online" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-muted-foreground" />
                  )}
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Users, label: 'Online agora', value: barOwnerBar.usersOnline, color: 'text-ship-online' },
                  { icon: Anchor, label: 'Ships hoje', value: barOwnerBar.shipsToday, color: 'text-primary' },
                  { icon: Star, label: 'Avaliação', value: barOwnerBar.rating, color: 'text-accent' },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="rounded-xl bg-card border border-border/50 p-4 flex flex-col items-center gap-1">
                    <Icon className={`w-5 h-5 ${color}`} />
                    <span className="text-xl font-bold">{value}</span>
                    <span className="text-[10px] text-muted-foreground text-center leading-tight">{label}</span>
                  </div>
                ))}
              </div>

              {/* Info rows */}
              <div className="rounded-2xl bg-card border border-border/50 divide-y divide-border/50">
                {[
                  { icon: FileText, label: 'Descrição', value: barOwnerBar.description },
                  { icon: Users, label: 'Capacidade', value: `${barOwnerBar.capacity} pessoas` },
                  { icon: Phone, label: 'Telefone', value: barOwnerBar.phone },
                  { icon: Store, label: 'Categoria', value: barOwnerBar.category },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 px-4 py-3.5">
                    <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium truncate">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Hours note */}
              <div className="rounded-xl bg-primary/10 border border-primary/20 p-4 flex items-start gap-3">
                <Clock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-primary">Dica</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Mantenha o status do bar atualizado para aparecer corretamente na listagem de bares próximos dos usuários.
                  </p>
                </div>
              </div>

              {/* Edit button */}
              <Button
                variant="outline"
                className="w-full border-border/50 hover:bg-secondary/50"
                onClick={() => setView('register')}
              >
                Editar informações do bar
              </Button>
            </motion.div>
          )}

          {/* ── REGISTRATION FORM ── */}
          {(view === 'register' || !barOwnerBar) && (
            <motion.div
              key="register"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
            >
              {!barOwnerBar && (
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-primary/25">
                    <Store className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h2 className="text-2xl font-bold mb-1">Cadastre seu Bar</h2>
                  <p className="text-sm text-muted-foreground">
                    Apareça para centenas de pessoas que estão perto e aumentem seus ships!
                  </p>
                </div>
              )}

              {barOwnerBar && (
                <div className="flex items-center gap-2 mb-6">
                  <button
                    onClick={() => setView('dashboard')}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    ← Voltar ao painel
                  </button>
                </div>
              )}

              <AnimatePresence>
                {saved && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex items-center gap-3 p-4 rounded-xl bg-ship-online/10 border border-ship-online/30 mb-5"
                  >
                    <CheckCircle className="w-5 h-5 text-ship-online" />
                    <p className="text-sm font-medium text-ship-online">Bar cadastrado com sucesso!</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleRegister} className="space-y-5">
                {/* Photo placeholder */}
                <div className="flex flex-col items-center justify-center h-32 rounded-2xl border-2 border-dashed border-border/60 bg-secondary/20 cursor-pointer hover:bg-secondary/30 transition-colors gap-2">
                  <Camera className="w-8 h-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Adicionar foto do bar</span>
                </div>

                <div className="space-y-2">
                  <Label>Nome do bar *</Label>
                  <Input
                    placeholder="Ex: The Blue Note"
                    value={form.name}
                    onChange={set('name')}
                    className="bg-secondary/50 border-border/50 h-12"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Endereço completo *</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Rua, número - Bairro, Cidade"
                      value={form.address}
                      onChange={set('address')}
                      className="pl-9 bg-secondary/50 border-border/50 h-12"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Input
                    placeholder="Conte um pouco sobre o seu bar..."
                    value={form.description}
                    onChange={set('description')}
                    className="bg-secondary/50 border-border/50 h-12"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Capacidade</Label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="150"
                        type="number"
                        value={form.capacity}
                        onChange={set('capacity')}
                        className="pl-9 bg-secondary/50 border-border/50 h-12"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Telefone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="(11) 99999-9999"
                        value={form.phone}
                        onChange={set('phone')}
                        className="pl-9 bg-secondary/50 border-border/50 h-12"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Categoria</Label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, category: cat }))}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                          form.category === cat
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'border-border/50 text-muted-foreground hover:text-foreground hover:border-border'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold text-base mt-2"
                  disabled={isLoading || saved}
                >
                  {isLoading ? (
                    <motion.div
                      className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                  ) : saved ? (
                    <span className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" /> Cadastrado!
                    </span>
                  ) : barOwnerBar ? (
                    'Salvar alterações'
                  ) : (
                    <span className="flex items-center gap-2">
                      Cadastrar bar <ChevronRight className="w-4 h-4" />
                    </span>
                  )}
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
