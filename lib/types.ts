export interface User {
  id: string
  name: string
  age: number
  bio: string
  photo: string
  interests: string[]
  isOnline: boolean
}

export interface Bar {
  id: string
  name: string
  address: string
  city: string
  distance: number
  photo: string
  usersOnline: number
  coordinates: {
    lat: number
    lng: number
  }
}

export interface Match {
  id: string
  users: [string, string]
  createdAt: Date
  lastMessage?: Message
}

export interface Message {
  id: string
  matchId: string
  senderId: string
  content: string
  createdAt: Date
  read: boolean
}

export interface LocationRoom {
  barId: string
  users: User[]
  enteredAt: Date
}
