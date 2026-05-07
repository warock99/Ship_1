'use client'

import { createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode } from 'react'
import type { User, Bar, Match, Message } from '@/lib/types'
import { mockUsers, mockBars, mockMatches, mockMessages } from '@/lib/mock-data'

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
    showAge: true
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
  selectBar: (barId: string) => void
  enterRoom: () => void
  exitRoom: () => void

  matches: Match[]
  likedUsers: string[]
  passedUsers: string[]
  likeUser: (userId: string) => void
  passUser: (userId: string) => void
  checkMatch: (userId: string) => boolean

  messages: Message[]
  sendMessage: (matchId: string, content: string) => void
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
  const [dbBars, setDbBars] = useState<Bar[]>([])
  const [matches, setMatches] = useState<Match[]>(mockMatches)
  const [likedUsers, setLikedUsers] = useState<string[]>([])
  const [passedUsers, setPassedUsers] = useState<string[]>([])
  const [messages, setMessages] = useState<Message[]>(mockMessages)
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

  const ownerBarAsBar: Bar | null = useMemo(() => {
    if (!barOwnerBar || !barOwnerBar.isOpen || !barOwnerBar.coordinates) return null
    return {
      id: 'owner-bar',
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
    const without = baseBars.filter((b) => b.id !== 'owner-bar')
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
    setUser({ ...defaultUser, ...data.user })
    setIsBarOwner(false)
    setIsAuthenticated(true)
    setCurrentScreen('home')
  }, [])

  const loginAsBar = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login-bar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Erro ao entrar como bar.')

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
        coordinates: data.bar.lat && data.bar.lng ? { lat: data.bar.lat, lng: data.bar.lng } : null,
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
    setUser({ ...defaultUser, ...json.user })
    setIsBarOwner(false)
    setIsAuthenticated(true)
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
    setIsAuthenticated(false)
    setIsBarOwner(false)
    setBarOwnerBar(null)
    setCurrentBar(null)
    setIsInRoom(false)
    setUser(defaultUser)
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
      if (bar) {
        setSelectedBar(bar)
        setUsersInRoom(mockUsers.filter((u) => u.id !== user.id))
        setCurrentScreen('bar')
      }
    },
    [user.id, allBars]
  )

  const enterRoom = useCallback(() => {
    if (selectedBar) { setCurrentBar(selectedBar); setIsInRoom(true) }
  }, [selectedBar])

  const exitRoom = useCallback(() => {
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
    (userId: string) => {
      setLikedUsers((prev) => [...prev, userId])
      const isMatch = Math.random() > 0.5
      if (isMatch) {
        const matchedUser = mockUsers.find((u) => u.id === userId)
        if (matchedUser) {
          const newMatch: Match = { id: `match-${Date.now()}`, users: [user.id, userId], createdAt: new Date() }
          setMatches((prev) => [...prev, newMatch])
        }
      }
    },
    [user.id]
  )

  const passUser = useCallback((userId: string) => {
    setPassedUsers((prev) => [...prev, userId])
  }, [])

  const checkMatch = useCallback(
    (userId: string) => matches.some((m) => m.users.includes(userId)),
    [matches]
  )

  const sendMessage = useCallback(
    (matchId: string, content: string) => {
      const newMessage: Message = {
        id: `msg-${Date.now()}`,
        matchId,
        senderId: user.id,
        content,
        createdAt: new Date(),
        read: false,
      }
      setMessages((prev) => [...prev, newMessage])
      setMatches((prev) => prev.map((m) => (m.id === matchId ? { ...m, lastMessage: newMessage } : m)))
    },
    [user.id]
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
