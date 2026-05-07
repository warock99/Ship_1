'use client'

import { createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode } from 'react'
import type { User, Bar, Match, Message } from '@/lib/types'
import { mockUsers, mockBars, mockMatches, mockMessages, currentUser } from '@/lib/mock-data'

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
  const [user, setUser] = useState<User>(currentUser)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isBarOwner, setIsBarOwner] = useState(false)
  const [barOwnerBar, setBarOwnerBar] = useState<BarOwnerData | null>(null)

  const [selectedBar, setSelectedBar] = useState<Bar | null>(null)
  const [currentBar, setCurrentBar] = useState<Bar | null>(null)
  const [isInRoom, setIsInRoom] = useState(false)
  const [usersInRoom, setUsersInRoom] = useState<User[]>([])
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

  // Convert barOwnerBar → Bar so it appears in the list for regular users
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

  const allBars: Bar[] = useMemo(() => {
    if (!ownerBarAsBar) return mockBars
    const without = mockBars.filter((b) => b.id !== 'owner-bar')
    return [ownerBarAsBar, ...without]
  }, [ownerBarAsBar])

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

    // Filter by city when we know the user's city
    const cityFiltered =
      locationCityRaw
        ? mapped.filter((bar) =>
            bar.city.toLowerCase().includes(locationCityRaw.toLowerCase()) ||
            locationCityRaw.toLowerCase().includes(bar.city.toLowerCase())
          )
        : mapped

    return userLocation ? cityFiltered.sort((a, b) => a.distance - b.distance) : cityFiltered
  }, [userLocation, allBars, locationCityRaw])

  const login = useCallback(async (_email: string, _password: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsBarOwner(false)
    setIsAuthenticated(true)
    setCurrentScreen('home')
  }, [])

  const loginAsBar = useCallback(async (_email: string, _password: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsBarOwner(true)
    setIsAuthenticated(true)
    // Demo bar pre-loaded for demo login
    setBarOwnerBar({
      name: 'Meu Bar Demo',
      address: 'Rua Augusta, 2000 - São Paulo',
      city: 'São Paulo',
      description: 'Um bar incrível com ótimas drinks e música ao vivo.',
      capacity: '120',
      phone: '(11) 99999-9999',
      category: 'Bar',
      photo: 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=600&h=400&fit=crop',
      coordinates: { lat: -23.5530, lng: -46.6420 },
      isOpen: true,
      usersOnline: 12,
      shipsToday: 7,
      rating: 4.8,
    })
    setCurrentScreen('bar-owner')
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setUser((prev) => ({ ...prev, name: data.name, age: data.age, bio: data.bio, interests: data.interests }))
    setIsBarOwner(false)
    setIsAuthenticated(true)
    setCurrentScreen('home')
  }, [])

  const logout = useCallback(() => {
    setIsAuthenticated(false)
    setIsBarOwner(false)
    setCurrentBar(null)
    setIsInRoom(false)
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
    setBarOwnerBar((prev) => prev ? { ...prev, isOpen: !prev.isOpen } : prev)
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
