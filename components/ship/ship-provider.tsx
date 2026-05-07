'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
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

interface ShipContextType {
  // User state
  user: User
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  updateProfile: (data: Partial<User>) => void
  
  // Location state
  currentBar: Bar | null
  selectedBar: Bar | null
  isInRoom: boolean
  usersInRoom: User[]
  selectBar: (barId: string) => void
  enterRoom: () => void
  exitRoom: () => void
  
  // Matching state
  matches: Match[]
  likedUsers: string[]
  passedUsers: string[]
  likeUser: (userId: string) => void
  passUser: (userId: string) => void
  checkMatch: (userId: string) => boolean
  
  // Chat state
  messages: Message[]
  sendMessage: (matchId: string, content: string) => void
  getMessagesForMatch: (matchId: string) => Message[]
  
  // Bars
  bars: Bar[]
  
  // Settings
  settings: Settings
  updateSettings: (data: Partial<Settings>) => void
  
  // Navigation
  currentScreen: Screen
  setCurrentScreen: (screen: Screen) => void
}

type Screen = 'login' | 'register' | 'home' | 'bar' | 'swipe' | 'chat' | 'profile' | 'matches' | 'settings' | 'privacy' | 'notifications'

interface RegisterData {
  name: string
  email: string
  password: string
  age: number
  bio: string
  interests: string[]
}

const ShipContext = createContext<ShipContextType | null>(null)

export function useShip() {
  const context = useContext(ShipContext)
  if (!context) {
    throw new Error('useShip must be used within a ShipProvider')
  }
  return context
}

export function ShipProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(currentUser)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [selectedBar, setSelectedBar] = useState<Bar | null>(null)
  const [currentBar, setCurrentBar] = useState<Bar | null>(null)
  const [isInRoom, setIsInRoom] = useState(false)
  const [usersInRoom, setUsersInRoom] = useState<User[]>([])
  const [matches, setMatches] = useState<Match[]>(mockMatches)
  const [likedUsers, setLikedUsers] = useState<string[]>([])
  const [passedUsers, setPassedUsers] = useState<string[]>([])
  const [messages, setMessages] = useState<Message[]>(mockMessages)
  const [currentScreen, setCurrentScreen] = useState<Screen>('login')
  const [settings, setSettings] = useState<Settings>({
    notifications: {
      matches: true,
      messages: true,
      nearbyBars: true,
      marketing: false,
    },
    privacy: {
      showOnlineStatus: true,
      showDistance: true,
      showAge: true,
    },
  })

  const login = useCallback(async (email: string, password: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsAuthenticated(true)
    setCurrentScreen('home')
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setUser(prev => ({
      ...prev,
      name: data.name,
      age: data.age,
      bio: data.bio,
      interests: data.interests,
    }))
    setIsAuthenticated(true)
    setCurrentScreen('home')
  }, [])

  const logout = useCallback(() => {
    setIsAuthenticated(false)
    setCurrentBar(null)
    setIsInRoom(false)
    setCurrentScreen('login')
  }, [])

  const updateProfile = useCallback((data: Partial<User>) => {
    setUser(prev => ({ ...prev, ...data }))
  }, [])

  const selectBar = useCallback((barId: string) => {
    const bar = mockBars.find(b => b.id === barId)
    if (bar) {
      setSelectedBar(bar)
      // Simulate users in the room (for counting purposes)
      setUsersInRoom(mockUsers.filter(u => u.id !== user.id))
      setCurrentScreen('bar')
    }
  }, [user.id])

  const enterRoom = useCallback(() => {
    if (selectedBar) {
      setCurrentBar(selectedBar)
      setIsInRoom(true)
    }
  }, [selectedBar])

  const exitRoom = useCallback(() => {
    setIsInRoom(false)
    setCurrentBar(null)
    setSelectedBar(null)
    setUsersInRoom([])
    setCurrentScreen('home')
  }, [])

  const updateSettings = useCallback((data: Partial<Settings>) => {
    setSettings(prev => ({
      ...prev,
      ...data,
      notifications: { ...prev.notifications, ...data.notifications },
      privacy: { ...prev.privacy, ...data.privacy },
    }))
  }, [])

  const likeUser = useCallback((userId: string) => {
    setLikedUsers(prev => [...prev, userId])
    
    // Check for match (simulate 50% chance the other person liked you too)
    const isMatch = Math.random() > 0.5
    if (isMatch) {
      const matchedUser = mockUsers.find(u => u.id === userId)
      if (matchedUser) {
        const newMatch: Match = {
          id: `match-${Date.now()}`,
          users: [user.id, userId],
          createdAt: new Date(),
        }
        setMatches(prev => [...prev, newMatch])
        return true
      }
    }
    return false
  }, [user.id])

  const passUser = useCallback((userId: string) => {
    setPassedUsers(prev => [...prev, userId])
  }, [])

  const checkMatch = useCallback((userId: string) => {
    return matches.some(m => m.users.includes(userId))
  }, [matches])

  const sendMessage = useCallback((matchId: string, content: string) => {
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      matchId,
      senderId: user.id,
      content,
      createdAt: new Date(),
      read: false,
    }
    setMessages(prev => [...prev, newMessage])
    
    // Update last message in match
    setMatches(prev => prev.map(m => 
      m.id === matchId ? { ...m, lastMessage: newMessage } : m
    ))
  }, [user.id])

  const getMessagesForMatch = useCallback((matchId: string) => {
    return messages.filter(m => m.matchId === matchId)
  }, [messages])

  return (
    <ShipContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        register,
        logout,
        updateProfile,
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
        bars: mockBars,
        settings,
        updateSettings,
        currentScreen,
        setCurrentScreen,
      }}
    >
      {children}
    </ShipContext.Provider>
  )
}
