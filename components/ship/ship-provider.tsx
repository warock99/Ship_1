'use client'

import { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo, type ReactNode } from 'react'
import type { User, Bar, Match, Message } from '@/lib/types'
import { mockUsers, mockBars, mockMatches, mockMessages } from '@/lib/mock-data'
import { showNotification } from '@/lib/notifications'

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop'

function isDbId(id: string): boolean {
  return id.length === 36 && id.includes('-')
}

async function fetchBarsFromDB(): Promise<Bar[]> {
  try {
    const res = await fetch('/api/bars')
    if (!res.ok) return []
    const data = await res.json()
    return data.bars ?? []
  } catch {
    return []
  }
}

interface Settings {
  notifications: {
    matches: boolean
    messages: boolean
    nearbyBars: boolean
    marketing: boolean
  }
  privacy: {
    showOnlineStatus: boolean
    showDistance: boolean
    showAge: boolean
  }
}

export interface BarOwnerData {
  barId?: string
  name: string
  address: string
  city: string
  description: string
  capacity: string
  phone: string
  category: string
  photo: string
  coordinates: { lat: number; lng: number } | null
  isOpen: boolean
  usersOnline: number
  shipsToday: number
  rating: number
}

const defaultUser: User = {
  id: '',
  name: '',
  age: 0,
  bio: '',
  photo: '',
  interests: [],
  isOnline: true,
}

interface ShipContextType {
  user: User
  isAuthenticated: boolean
  isBarOwner: boolean
  login: (email: string, password: string) => Promise<void>
  loginAsBar: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  updateProfile: (data: Partial<User>) => void

  barOwnerBar: BarOwnerData | null
  registerBar: (data: Omit<BarOwnerData, 'isOpen' | 'usersOnline' | 'shipsToday' | 'rating'>) => void
  createBarOwnerAccount: (data: CreateBarAccountData) => Promise<void>
  toggleBarOpen: () => void

  currentBar: Bar | null
  selectedBar: Bar | null
  isInRoom: boolean
  usersInRoom: User[]
  knownUsers: Record<string, User>
  selectBar: (barId: string) => void
  enterRoom: () => void
  exitRoom: () => void

  matches: Match[]
  likedUsers: string[]
  passedUsers: string[]
  likeUser: (userId: string) => Promise<boolean>
  passUser: (userId: string) => void
  checkMatch: (userId: string) => boolean

  messages: Message[]
  sendMessage: (matchId: string, content: string) => Promise<void>
  getMessagesForMatch: (matchId: string) => Message[]

  selectedMatchId: string | null
  setSelectedMatchId: (id: string | null) => void

  bars: Bar[]
  barsWithDistance: Bar[]

  settings: Settings
  updateSettings: (data: Partial<Settings>) => void

  currentScreen: Screen
  setCurrentScreen: (screen: Screen) => void

  userLocation: { lat: number; lng: number } | null
  locationCity: string
  locationLoading: boolean
  requestLocation: () => void
}

type Screen =
  | 'login'
  | 'register'
  | 'bar-register'
  | 'bar-owner'
  | 'home'
  | 'bar'
  | 'swipe'
  | 'ships'
  | 'chat'
  | 'profile'
  | 'settings'
  | 'privacy'
  | 'notifications'

interface RegisterData {
  name: string
  email: string
  password: string
  age: number
  bio: string
  interests: string[]
}

interface CreateBarAccountData {
  ownerName: string
  email: string
  password: string
  barName: string
  address: string
  city: string
  description: string
  capacity: string
  phone: string
  category: string
  photo: string
  coordinates: { lat: number; lng: number } | null
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const ShipContext = createContext<ShipContextType | null>(null)

export function useShip() {
  const context = useContext(ShipContext)
  if (!context) throw new Error('useShip must be used within a ShipProvider')
  return context
}

export function ShipProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(defaultUser)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isBarOwner, setIsBarOwner] = useState(false)
  const [barOwnerBar, setBarOwnerBar] = useState<BarOwnerData | null>(null)

  const [selectedBar, setSelectedBar] = useState<Bar | null>(null)
  const [currentBar, setCurrentBar] = useState<Bar | null>(null)
  const [isInRoom, setIsInRoom] = useState(false)
  const [usersInRoom, setUsersInRoom] = useState<User[]>([])
  const [knownUsers, setKnownUsers] = useState<Record<string, User>>({})
  const [dbBars, setDbBars] = useState<Bar[]>([])
  const [matches, setMatches] = useState<Match[]>(mockMatches)
  const [likedUsers, setLikedUsers] = useState<string[]>([])
  const [passedUsers, setPassedUsers] = useState<string[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [currentScreen, setCurrentScreen] = useState<Screen>('login')
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [locationCity, setLocationCity] = useState('Sua localização')
  const [locationCityRaw, setLocationCityRaw] = useState('')
  const [locationLoading, setLocationLoading] = useState(false)
  const [settings, setSettings] = useState<Settings>({
    notifications: { matches: true, messages: true, nearbyBars: true, marketing: false },
    privacy: { showOnlineStatus: true, showDistance: true, showAge: true },
  })

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const chatPollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const userRef = useRef(user)
  const currentBarRef = useRef(currentBar)
  const isInRoomRef = useRef(isInRoom)
  const selectedMatchIdRef = useRef<string | null>(null)
  const settingsRef = useRef(settings)
  useEffect(() => { userRef.current = user }, [user])
  useEffect(() => { currentBarRef.current = currentBar }, [currentBar])
  useEffect(() => { isInRoomRef.current = isInRoom }, [isInRoom])
  useEffect(() => { selectedMatchIdRef.current = selectedMatchId }, [selectedMatchId])
  useEffect(() => { settingsRef.current = settings }, [settings])

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
      if (chatPollRef.current) clearInterval(chatPollRef.current)
    }
  }, [])

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const saved = localStorage.getItem('ship_session')
        if (!saved) return
        const session = JSON.parse(saved)
        if (!session?.user?.id) return

        // Verifica o token com o Supabase Auth
        const refreshToken = localStorage.getItem('ship_refresh_token')
        if (refreshToken) {
          const verifyRes = await fetch('/api/auth/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          })
          if (!verifyRes.ok) {
            // Sessão expirada — limpa tudo
            localStorage.removeItem('ship_session')
            localStorage.removeItem('ship_refresh_token')
            return
          }
          const verifyData = await verifyRes.json()
          if (verifyData.refreshToken) {
            localStorage.setItem('ship_refresh_token', verifyData.refreshToken)
          }
        }

        setUser(session.user)
        setIsAuthenticated(true)
        if (session.isBarOwner && session.barOwnerBar) {
          setIsBarOwner(true)
          const restoredBar = session.barOwnerBar
          if (restoredBar.coordinates) {
            restoredBar.coordinates = {
              lat: parseFloat(restoredBar.coordinates.lat),
              lng: parseFloat(restoredBar.coordinates.lng),
            }
          }
          setBarOwnerBar(restoredBar)
          setCurrentScreen('bar-owner')
        } else {
          setCurrentScreen('home')
          loadMatchesFromDB(session.user.id)
        }
      } catch {}
    }
    restoreSession()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    try {
      if (isAuthenticated) {
        localStorage.setItem('ship_session', JSON.stringify({ user, isBarOwner, barOwnerBar }))
      } else {
        localStorage.removeItem('ship_session')
      }
    } catch {}
  }, [isAuthenticated, user, isBarOwner, barOwnerBar])

  const requestLocation = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) return
    setLocationLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        setUserLocation({ lat: latitude, lng: longitude })
        setLocationLoading(false)
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=pt-BR`,
            { headers: { 'User-Agent': 'ShipApp/1.0' } }
          )
          const data = await res.json()
          const city =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.county ||
            data.address?.state ||
            ''
          const state = data.address?.state_code || ''
          setLocationCityRaw(city)
          setLocationCity(city ? (state ? `${city}, ${state}` : city) : 'Sua localização')
        } catch {
          setLocationCity('Sua localização')
        }
      },
      () => { setLocationLoading(false) },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    )
  }, [])

  useEffect(() => { requestLocation() }, [requestLocation])

  useEffect(() => {
    fetchBarsFromDB().then((bars) => {
      if (bars.length > 0) setDbBars(bars)
    })
  }, [])

  const loadMatchesFromDB = useCallback(async (userId: string) => {
    if (!isDbId(userId)) return
    try {
      const res = await fetch(`/api/matches/${userId}`)
      if (!res.ok) return
      const data = await res.json()
      if (data.matches && data.matches.length > 0) {
        const dbMatches: Match[] = data.matches.map((m: { id: string; users: [string, string]; createdAt: string }) => ({
          id: m.id,
          users: m.users,
          createdAt: new Date(m.createdAt),
        }))
        setMatches(dbMatches)
        const users: Record<string, User> = {}
        data.matches.forEach((m: { otherUser?: User }) => {
          if (m.otherUser) {
            users[m.otherUser.id] = {
              ...m.otherUser,
              photo: m.otherUser.photo || DEFAULT_PHOTO,
            }
          }
        })
        setKnownUsers((prev) => ({ ...prev, ...users }))
      }
    } catch {}
  }, [])

  const loadChatMessages = useCallback(async (matchId: string) => {
    if (!isDbId(matchId)) return
    try {
      const res = await fetch(`/api/messages/${matchId}`)
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data.messages)) {
        const dbMessages: Message[] = data.messages.map((m: Message & { createdAt: string }) => ({
          ...m,
          createdAt: new Date(m.createdAt),
        }))
        setMessages((prev) => {
          const existing = prev.filter((m) => m.matchId === matchId)
          const existingIds = new Set(existing.map((m) => m.id))
          const uid = userRef.current.id
          const newFromOthers = dbMessages.filter(
            (m) => !existingIds.has(m.id) && m.senderId !== uid
          )
          if (newFromOthers.length > 0 && settingsRef.current.notifications.messages) {
            const sender = newFromOthers[newFromOthers.length - 1]
            showNotification('Nova mensagem no Ship 💬', {
              body: sender.content.length > 80 ? sender.content.slice(0, 80) + '…' : sender.content,
              tag: `msg-${matchId}`,
              renotify: true,
              data: { action: 'open-chat', matchId },
            })
          }
          const others = prev.filter((m) => m.matchId !== matchId)
          return [...others, ...dbMessages]
        })
        if (dbMessages.length > 0) {
          const lastMsg = dbMessages[dbMessages.length - 1]
          setMatches((prev) =>
            prev.map((m) => (m.id === matchId ? { ...m, lastMessage: lastMsg } : m))
          )
        }
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (chatPollRef.current) { clearInterval(chatPollRef.current); chatPollRef.current = null }
    if (!selectedMatchId || !isDbId(selectedMatchId)) return
    loadChatMessages(selectedMatchId)
    chatPollRef.current = setInterval(() => {
      const mid = selectedMatchIdRef.current
      if (mid && isDbId(mid)) loadChatMessages(mid)
    }, 4000)
    return () => {
      if (chatPollRef.current) { clearInterval(chatPollRef.current); chatPollRef.current = null }
    }
  }, [selectedMatchId, loadChatMessages])

  const fetchRoomUsers = useCallback(async (barId: string, userId: string) => {
    if (!isDbId(barId)) {
      setUsersInRoom(mockUsers.filter((u) => u.id !== userId))
      return
    }
    try {
      const res = await fetch(`/api/bars/${barId}/users?currentUserId=${userId}`)
      if (!res.ok) return
      const data = await res.json()
      const users: User[] = (data.users || []).map((u: User) => ({
        ...u,
        photo: u.photo || DEFAULT_PHOTO,
      }))
      setUsersInRoom(users)
      const map: Record<string, User> = {}
      users.forEach((u) => { map[u.id] = u })
      setKnownUsers((prev) => ({ ...prev, ...map }))
    } catch {}
  }, [])

  const ownerBarAsBar: Bar | null = useMemo(() => {
    if (!barOwnerBar || !barOwnerBar.isOpen || !barOwnerBar.coordinates) return null
    return {
      id: barOwnerBar.barId || 'owner-bar',
      name: barOwnerBar.name,
      address: barOwnerBar.address,
      city: barOwnerBar.city || '',
      distance: 0,
      photo: barOwnerBar.photo || 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=600&h=400&fit=crop',
      usersOnline: barOwnerBar.usersOnline,
      coordinates: barOwnerBar.coordinates,
    }
  }, [barOwnerBar])

  const baseBars: Bar[] = useMemo(() => {
    return dbBars.length > 0 ? dbBars : mockBars
  }, [dbBars])

  const allBars: Bar[] = useMemo(() => {
    if (!ownerBarAsBar) return baseBars
    const without = baseBars.filter((b) => b.id !== ownerBarAsBar.id)
    return [ownerBarAsBar, ...without]
  }, [ownerBarAsBar, baseBars])

  const barsWithDistance = useMemo(() => {
    const mapped = userLocation
      ? allBars.map((bar) => ({
          ...bar,
          distance:
            Math.round(
              haversineKm(userLocation.lat, userLocation.lng, bar.coordinates.lat, bar.coordinates.lng) * 10
            ) / 10,
        }))
      : allBars

    const cityFiltered =
      locationCityRaw
        ? mapped.filter((bar) =>
            bar.city.toLowerCase().includes(locationCityRaw.toLowerCase()) ||
            locationCityRaw.toLowerCase().includes(bar.city.toLowerCase())
          )
        : mapped

    return userLocation ? cityFiltered.sort((a, b) => a.distance - b.distance) : cityFiltered
  }, [userLocation, allBars, locationCityRaw])

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Erro ao entrar.')
    const loggedUser = { ...defaultUser, ...data.user }
    if (data.refreshToken) {
      try { localStorage.setItem('ship_refresh_token', data.refreshToken) } catch {}
    }
    setUser(loggedUser)
    setIsBarOwner(false)
    setIsAuthenticated(true)
    setMatches([])
    setCurrentScreen('home')
    loadMatchesFromDB(loggedUser.id)
  }, [loadMatchesFromDB])

  const loginAsBar = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login-bar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Erro ao entrar como bar.')
    if (data.refreshToken) {
      try { localStorage.setItem('ship_refresh_token', data.refreshToken) } catch {}
    }
    setIsBarOwner(true)
    setIsAuthenticated(true)

    if (data.bar) {
      setBarOwnerBar({
        barId: data.bar.id,
        name: data.bar.name,
        address: data.bar.address,
        city: data.bar.city || '',
        description: data.bar.description || '',
        capacity: data.bar.capacity || '',
        phone: data.bar.phone || '',
        category: data.bar.category || 'Bar',
        photo: data.bar.photo || '',
        coordinates: data.bar.lat && data.bar.lng ? { lat: parseFloat(data.bar.lat), lng: parseFloat(data.bar.lng) } : null,
        isOpen: data.bar.is_open ?? false,
        usersOnline: data.bar.users_online ?? 0,
        shipsToday: data.bar.ships_today ?? 0,
        rating: data.bar.rating ?? 0,
      })
    } else {
      setBarOwnerBar(null)
    }

    setCurrentScreen('bar-owner')
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.error || 'Erro ao criar conta.')
    const newUser = { ...defaultUser, ...json.user }
    if (json.refreshToken) {
      try { localStorage.setItem('ship_refresh_token', json.refreshToken) } catch {}
    }
    setUser(newUser)
    setIsBarOwner(false)
    setIsAuthenticated(true)
    setMatches([])
    setCurrentScreen('home')
  }, [])

  const createBarOwnerAccount = useCallback(async (data: CreateBarAccountData) => {
    const res = await fetch('/api/auth/register-bar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.ownerName,
        email: data.email,
        password: data.password,
        barName: data.barName,
        address: data.address,
        city: data.city,
        description: data.description,
        capacity: data.capacity,
        phone: data.phone,
        category: data.category,
        photo: data.photo,
        lat: data.coordinates?.lat ?? null,
        lng: data.coordinates?.lng ?? null,
      }),
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.error || 'Erro ao cadastrar bar.')
    if (json.refreshToken) {
      try { localStorage.setItem('ship_refresh_token', json.refreshToken) } catch {}
    }
    setIsBarOwner(true)
    setIsAuthenticated(true)
    setBarOwnerBar({
      barId: json.bar?.id,
      name: data.barName,
      address: data.address,
      city: data.city,
      description: data.description,
      capacity: data.capacity,
      phone: data.phone,
      category: data.category,
      photo: data.photo,
      coordinates: data.coordinates,
      isOpen: false,
      usersOnline: 0,
      shipsToday: 0,
      rating: 0,
    })
    setCurrentScreen('bar-owner')
  }, [])

  const logout = useCallback(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
    const bar = currentBarRef.current
    const uid = userRef.current.id
    if (bar && isDbId(bar.id) && isDbId(uid)) {
      fetch('/api/bars/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: uid, barId: bar.id }),
      }).catch(() => {})
    }
    // Invalida a sessão no Supabase Auth
    fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }).catch(() => {})
    try {
      localStorage.removeItem('ship_refresh_token')
    } catch {}
    if (chatPollRef.current) { clearInterval(chatPollRef.current); chatPollRef.current = null }
    setIsAuthenticated(false)
    setIsBarOwner(false)
    setBarOwnerBar(null)
    setCurrentBar(null)
    setIsInRoom(false)
    setUser(defaultUser)
    setUsersInRoom([])
    setKnownUsers({})
    setMatches([])
    setMessages([])
    setSelectedMatchId(null)
    setCurrentScreen('login')
  }, [])

  const updateProfile = useCallback((data: Partial<User>) => {
    setUser((prev) => ({ ...prev, ...data }))
  }, [])

  const registerBar = useCallback(
    (data: Omit<BarOwnerData, 'isOpen' | 'usersOnline' | 'shipsToday' | 'rating'>) => {
      setBarOwnerBar((prev) => ({
        isOpen: false,
        usersOnline: 0,
        shipsToday: 0,
        rating: 0,
        ...prev,
        ...data,
      }))
    },
    []
  )

  const toggleBarOpen = useCallback(() => {
    setBarOwnerBar((prev) => {
      if (!prev) return prev
      const newIsOpen = !prev.isOpen
      if (prev.barId) {
        fetch('/api/bars/toggle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ barId: prev.barId, isOpen: newIsOpen }),
        }).then(() => {
          fetchBarsFromDB().then((bars) => { if (bars.length > 0) setDbBars(bars) })
        })
      }
      return { ...prev, isOpen: newIsOpen }
    })
  }, [])

  const selectBar = useCallback(
    (barId: string) => {
      const bar = allBars.find((b) => b.id === barId)
      if (!bar) return

      // If user is already in a DIFFERENT bar, auto-checkout before entering new one
      const prevBar = currentBarRef.current
      if (isInRoomRef.current && prevBar && prevBar.id !== barId) {
        if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
        const uid = userRef.current.id
        if (isDbId(prevBar.id) && isDbId(uid)) {
          fetch('/api/bars/checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: uid, barId: prevBar.id }),
          }).catch(() => {})
        }
        setIsInRoom(false)
        setCurrentBar(null)
        setUsersInRoom([])
      }

      // If returning to the SAME bar already entered, just navigate back
      if (isInRoomRef.current && prevBar && prevBar.id === barId) {
        setSelectedBar(bar)
        setCurrentScreen('bar')
        return
      }

      setSelectedBar(bar)
      if (isDbId(barId)) {
        fetchRoomUsers(barId, userRef.current.id)
      } else {
        setUsersInRoom(mockUsers.filter((u) => u.id !== userRef.current.id))
      }
      setCurrentScreen('bar')
    },
    [allBars, fetchRoomUsers]
  )

  const enterRoom = useCallback(() => {
    const bar = selectedBar
    if (!bar) return
    setCurrentBar(bar)
    setIsInRoom(true)

    const uid = userRef.current.id

    if (isDbId(bar.id) && isDbId(uid)) {
      fetch('/api/bars/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: uid, barId: bar.id }),
      }).catch(() => {})
    }

    fetchRoomUsers(bar.id, uid)

    if (pollRef.current) clearInterval(pollRef.current)
    pollRef.current = setInterval(() => {
      fetchRoomUsers(bar.id, userRef.current.id)
    }, 8000)
  }, [selectedBar, fetchRoomUsers])

  const exitRoom = useCallback(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }

    const bar = currentBarRef.current
    const uid = userRef.current.id
    if (bar && isDbId(bar.id) && isDbId(uid)) {
      fetch('/api/bars/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: uid, barId: bar.id }),
      }).catch(() => {})
    }

    setIsInRoom(false)
    setCurrentBar(null)
    setSelectedBar(null)
    setUsersInRoom([])
    setCurrentScreen('home')
  }, [])

  const updateSettings = useCallback((data: Partial<Settings>) => {
    setSettings((prev) => ({
      ...prev,
      ...data,
      notifications: { ...prev.notifications, ...data.notifications },
      privacy: { ...prev.privacy, ...data.privacy },
    }))
  }, [])

  const likeUser = useCallback(
    async (userId: string): Promise<boolean> => {
      setLikedUsers((prev) => [...prev, userId])

      const uid = userRef.current.id

      if (!isDbId(uid) || !isDbId(userId)) {
        const isMatch = Math.random() > 0.5
        if (isMatch) {
          const matchedUser = mockUsers.find((u) => u.id === userId)
          if (matchedUser) {
            const newMatch: Match = { id: `match-${Date.now()}`, users: [uid || 'current-user', userId], createdAt: new Date() }
            setMatches((prev) => [...prev, newMatch])
          }
        }
        return isMatch
      }

      try {
        const res = await fetch('/api/likes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ likerId: uid, likedId: userId, barId: currentBarRef.current?.id }),
        })
        const data = await res.json()
        if (data.isMatch && data.matchId) {
          if (data.otherUser) {
            setKnownUsers((prev) => ({
              ...prev,
              [data.otherUser.id]: { ...data.otherUser, photo: data.otherUser.photo || DEFAULT_PHOTO },
            }))
          }
          const newMatch: Match = { id: data.matchId, users: [uid, userId], createdAt: new Date() }
          setMatches((prev) => {
            if (prev.some((m) => m.id === data.matchId)) return prev
            return [...prev, newMatch]
          })
          if (settingsRef.current.notifications.matches) {
            const matchedName = data.otherUser?.name || 'alguém'
            showNotification('É um Ship! 💘', {
              body: `Você e ${matchedName} deram match! Mande uma mensagem agora.`,
              tag: `match-${data.matchId}`,
              data: { action: 'open-ships', matchId: data.matchId },
            })
          }
          return true
        }
        return false
      } catch {
        return false
      }
    },
    []
  )

  const passUser = useCallback((userId: string) => {
    setPassedUsers((prev) => [...prev, userId])
  }, [])

  const checkMatch = useCallback(
    (userId: string) => matches.some((m) => m.users.includes(userId)),
    [matches]
  )

  const sendMessage = useCallback(
    async (matchId: string, content: string) => {
      const uid = userRef.current.id || 'current-user'
      const tempId = `msg-${Date.now()}`
      const optimistic: Message = {
        id: tempId,
        matchId,
        senderId: uid,
        content,
        createdAt: new Date(),
        read: false,
      }
      setMessages((prev) => [...prev, optimistic])
      setMatches((prev) => prev.map((m) => (m.id === matchId ? { ...m, lastMessage: optimistic } : m)))

      if (!isDbId(matchId) || !isDbId(uid)) return

      try {
        const res = await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ matchId, senderId: uid, content }),
        })
        const data = await res.json()
        if (data.message) {
          const saved: Message = { ...data.message, createdAt: new Date(data.message.createdAt) }
          setMessages((prev) => {
            const hasTempId = prev.some((m) => m.id === tempId)
            const hasSavedId = prev.some((m) => m.id === saved.id)
            if (hasTempId) {
              return prev.map((m) => (m.id === tempId ? saved : m))
            } else if (!hasSavedId) {
              return [...prev.filter((m) => m.matchId !== matchId || m.id !== tempId), saved]
            }
            return prev
          })
          setMatches((prev) => prev.map((m) => (m.id === matchId ? { ...m, lastMessage: saved } : m)))
        }
      } catch {
        // keep optimistic message on network failure
      }
    },
    []
  )

  const getMessagesForMatch = useCallback(
    (matchId: string) => messages.filter((m) => m.matchId === matchId),
    [messages]
  )

  return (
    <ShipContext.Provider
      value={{
        user,
        isAuthenticated,
        isBarOwner,
        login,
        loginAsBar,
        register,
        logout,
        updateProfile,
        barOwnerBar,
        registerBar,
        createBarOwnerAccount,
        toggleBarOpen,
        currentBar,
        selectedBar,
        isInRoom,
        usersInRoom,
        knownUsers,
        selectBar,
        enterRoom,
        exitRoom,
        matches,
        likedUsers,
        passedUsers,
        likeUser,
        passUser,
        checkMatch,
        messages,
        sendMessage,
        getMessagesForMatch,
        selectedMatchId,
        setSelectedMatchId,
        bars: allBars,
        barsWithDistance,
        settings,
        updateSettings,
        currentScreen,
        setCurrentScreen,
        userLocation,
        locationCity,
        locationLoading,
        requestLocation,
      }}
    >
      {children}
    </ShipContext.Provider>
  )
}
