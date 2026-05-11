'use client'

import { useState, useRef } from 'react'
import dynamic from 'next/dynamic'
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
  CheckCircle,
  Clock,
  Star,
  Phone,
  FileText,
  ChevronRight,
  Anchor,
  ImagePlus,
  X,
  User,
  Mail,
  Lock,
  AlertCircle,
} from 'lucide-react'

const MapPicker = dynamic(
  () => import('./map-picker').then((m) => m.MapPicker),
  { ssr: false, loading: () => (
    <div className="h-64 rounded-2xl bg-secondary/30 border border-border/50 flex items-center justify-center">
      <p className="text-sm text-muted-foreground">Carregando mapa...</p>
    </div>
  )}
)

interface BarData {
  name: string
  address: string
  city: string
  description: string
  capacity: string
  phone: string
  category: string
  photo: string
  coordinates: { lat: number; lng: number } | null
}

const CATEGORIES = ['Bar', 'Balada', 'Pub', 'Lounge', 'Cervejaria', 'Rooftop', 'Restaurante-Bar']

export function BarOwnerScreen() {
  const { logout, barOwnerBar, registerBar, createBarOwnerAccount, toggleBarOpen } = useShip()
  const [view, setView] = useState<'dashboard' | 'register'>(barOwnerBar ? 'dashboard' : 'register')
  const [isLoading, setIsLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string>(barOwnerBar?.photo ?? '')
  const [ownerName, setOwnerName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [form, setForm] = useState<BarData>({
    name: barOwnerBar?.name ?? '',
    address: barOwnerBar?.address ?? '',
    city: barOwnerBar?.city ?? '',
    description: barOwnerBar?.description ?? '',
    capacity: barOwnerBar?.capacity ?? '',
    phone: barOwnerBar?.phone ?? '',
    category: barOwnerBar?.category ?? 'Bar',
    photo: barOwnerBar?.photo ?? '',
    coordinates: barOwnerBar?.coordinates ?? null,
  })

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string
      setPhotoPreview(dataUrl)
      setForm((prev) => ({ ...prev, photo: dataUrl }))
    }
    reader.readAsDataURL(file)
  }

  const removePhoto = () => {
    setPhotoPreview('')
    setForm((prev) => ({ ...prev, photo: '' }))
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleMapSelect = (coords: { lat: number; lng: number }, address: string, city: string) => {
    setForm((prev) => ({ ...prev, coordinates: coords, address, city }))
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.coordinates) {
      setError('Por favor, selecione a localização do bar no mapa.')
      return
    }
    setIsLoading(true)
    try {
      if (!barOwnerBar) {
        if (!ownerName || !email || !password) {
          setError('Preencha seu nome, e-mail e senha.')
          setIsLoading(false)
          return
        }
        await createBarOwnerAccount({
          ownerName,
          email,
          password,
          barName: form.name,
          address: form.address,
          city: form.city,
          description: form.description,
          capacity: form.capacity,
          phone: form.phone,
          category: form.category,
          photo: form.photo,
          coordinates: form.coordinates,
        })
      } else {
        registerBar(form)
        setSaved(true)
        setTimeout(() => {
          setSaved(false)
          setView('dashboard')
        }, 1500)
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar bar.')
    } finally {
      setIsLoading(false)
    }
  }

  const set = (field: keyof BarData) => (e: React.ChangeEvent<HTMLInputElement>) =>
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
              {/* Bar photo */}
              {barOwnerBar.photo && (
                <div className="relative w-full h-40 rounded-2xl overflow-hidden">
                  <img src={barOwnerBar.photo} alt={barOwnerBar.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                  <div className="absolute bottom-3 left-4">
                    <h2 className="text-lg font-bold">{barOwnerBar.name}</h2>
                    <p className="text-xs text-foreground/80 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {barOwnerBar.address}
                    </p>
                  </div>
                </div>
              )}

              {/* Status card */}
              <div className="rounded-2xl bg-card border border-border/50 p-5">
                {!barOwnerBar.photo && (
                  <div className="mb-4">
                    <h2 className="text-xl font-bold">{barOwnerBar.name}</h2>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" /> {barOwnerBar.address}
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-muted-foreground">Status do bar</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    barOwnerBar.isOpen ? 'bg-ship-online/20 text-ship-online' : 'bg-muted text-muted-foreground'
                  }`}>
                    {barOwnerBar.isOpen ? 'Aberto' : 'Fechado'}
                  </span>
                </div>
                <button
                  onClick={toggleBarOpen}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                    barOwnerBar.isOpen
                      ? 'border-ship-online/40 bg-ship-online/10 hover:bg-ship-online/20'
                      : 'border-border/50 bg-secondary/30 hover:bg-secondary/50'
                  }`}
                >
                  <span className="font-semibold text-sm">
                    {barOwnerBar.isOpen ? 'Bar aberto para ships' : 'Abrir bar para ships'}
                  </span>
                  {barOwnerBar.isOpen
                    ? <ToggleRight className="w-8 h-8 text-ship-online" />
                    : <ToggleLeft className="w-8 h-8 text-muted-foreground" />}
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

              {/* Coordinates badge */}
              {barOwnerBar.coordinates && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-ship-online/10 border border-ship-online/20">
                  <MapPin className="w-4 h-4 text-ship-online flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-ship-online">Localização registrada no mapa</p>
                    <p className="text-[11px] text-muted-foreground">
                      {Number(barOwnerBar.coordinates.lat).toFixed(5)}, {Number(barOwnerBar.coordinates.lng).toFixed(5)}
                    </p>
                  </div>
                </div>
              )}

              {/* Info rows */}
              <div className="rounded-2xl bg-card border border-border/50 divide-y divide-border/50">
                {[
                  { icon: FileText, label: 'Descrição', value: barOwnerBar.description || '—' },
                  { icon: Users, label: 'Capacidade', value: barOwnerBar.capacity ? `${barOwnerBar.capacity} pessoas` : '—' },
                  { icon: Phone, label: 'Telefone', value: barOwnerBar.phone || '—' },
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

              <div className="rounded-xl bg-primary/10 border border-primary/20 p-4 flex items-start gap-3">
                <Clock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-primary">Geofencing ativo</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Só pessoas num raio de 300m do seu bar poderão entrar no ship.
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full border-border/50 hover:bg-secondary/50"
                onClick={() => {
                  setForm({
                    name: barOwnerBar.name,
                    address: barOwnerBar.address,
                    city: barOwnerBar.city,
                    description: barOwnerBar.description,
                    capacity: barOwnerBar.capacity,
                    phone: barOwnerBar.phone,
                    category: barOwnerBar.category,
                    photo: barOwnerBar.photo,
                    coordinates: barOwnerBar.coordinates,
                  })
                  setPhotoPreview(barOwnerBar.photo)
                  setView('register')
                }}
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
                    Selecione no mapa e apareça para pessoas próximas!
                  </p>
                </div>
              )}

              {!barOwnerBar && (
                <div className="rounded-2xl bg-secondary/30 border border-border/50 p-4 mb-5 space-y-4">
                  <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Sua conta</p>
                  <div className="space-y-2">
                    <Label>Seu nome *</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input placeholder="Nome do proprietário" value={ownerName} onChange={(e) => setOwnerName(e.target.value)}
                        className="pl-9 bg-secondary/50 border-border/50 h-12" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>E-mail *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type="email" placeholder="contato@meubar.com" value={email} onChange={(e) => setEmail(e.target.value)}
                        className="pl-9 bg-secondary/50 border-border/50 h-12" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Senha *</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type="password" placeholder="Mínimo 6 caracteres" value={password} onChange={(e) => setPassword(e.target.value)}
                        className="pl-9 bg-secondary/50 border-border/50 h-12" required />
                    </div>
                  </div>
                </div>
              )}

              {barOwnerBar && (
                <button
                  onClick={() => setView('dashboard')}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 flex items-center gap-1"
                >
                  ← Voltar ao painel
                </button>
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
                    <p className="text-sm font-medium text-ship-online">Bar salvo com sucesso!</p>
                  </motion.div>
                )}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/30 mb-5"
                  >
                    <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                    <p className="text-sm text-destructive">{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleRegister} className="space-y-5">
                {/* Photo upload */}
                <div className="space-y-2">
                  <Label>Foto do bar</Label>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                  {photoPreview ? (
                    <div className="relative w-full h-40 rounded-2xl overflow-hidden group">
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button type="button" onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-medium backdrop-blur-sm transition-colors">
                          Trocar foto
                        </button>
                        <button type="button" onClick={removePhoto}
                          className="flex items-center gap-2 bg-destructive/70 hover:bg-destructive text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
                          <X className="w-4 h-4" /> Remover
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileInputRef.current?.click()}
                      className="w-full h-36 rounded-2xl border-2 border-dashed border-border/60 bg-secondary/20 hover:bg-secondary/40 hover:border-primary/50 transition-all flex flex-col items-center justify-center gap-2 group">
                      <div className="w-10 h-10 rounded-full bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                        <ImagePlus className="w-5 h-5 text-primary" />
                      </div>
                      <p className="text-sm font-medium">Adicionar foto do bar</p>
                      <p className="text-xs text-muted-foreground">Toque para escolher da galeria</p>
                    </button>
                  )}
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

                {/* Map location picker */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    Localização no mapa *
                    {form.coordinates && (
                      <span className="text-xs text-ship-online font-normal flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Selecionado
                      </span>
                    )}
                  </Label>
                  <p className="text-xs text-muted-foreground -mt-1">
                    Busque o endereço ou toque no mapa para marcar o local exato
                  </p>
                  <MapPicker
                    onSelect={handleMapSelect}
                    initialCoords={form.coordinates}
                    initialAddress={form.address}
                  />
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
                      <Input placeholder="150" type="number" value={form.capacity} onChange={set('capacity')}
                        className="pl-9 bg-secondary/50 border-border/50 h-12" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Telefone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input placeholder="(11) 99999-9999" value={form.phone} onChange={set('phone')}
                        className="pl-9 bg-secondary/50 border-border/50 h-12" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Categoria</Label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => (
                      <button key={cat} type="button" onClick={() => setForm((p) => ({ ...p, category: cat }))}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                          form.category === cat
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'border-border/50 text-muted-foreground hover:text-foreground hover:border-border'
                        }`}>
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <Button type="submit"
                  className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold text-base mt-2"
                  disabled={isLoading || saved}>
                  {isLoading ? (
                    <motion.div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                      animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
                  ) : saved ? (
                    <span className="flex items-center gap-2"><CheckCircle className="w-5 h-5" /> Salvo!</span>
                  ) : barOwnerBar ? 'Salvar alterações' : (
                    <span className="flex items-center gap-2">Cadastrar bar <ChevronRight className="w-4 h-4" /></span>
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
