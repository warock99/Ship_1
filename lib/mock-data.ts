import type { User, Bar, Match, Message } from './types'

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Ana Silva',
    age: 26,
    bio: 'Amante de música ao vivo e bons drinks. Sempre em busca de novas aventuras.',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=500&fit=crop',
    interests: ['Música', 'Viagens', 'Fotografia'],
    isOnline: true,
  },
  {
    id: '2',
    name: 'Carlos Mendes',
    age: 28,
    bio: 'Engenheiro de software que adora craft beer e jogos de tabuleiro.',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop',
    interests: ['Cerveja', 'Jogos', 'Tecnologia'],
    isOnline: true,
  },
  {
    id: '3',
    name: 'Juliana Costa',
    age: 24,
    bio: 'Designer criativa apaixonada por arte urbana e noites animadas.',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=500&fit=crop',
    interests: ['Arte', 'Dança', 'Moda'],
    isOnline: true,
  },
  {
    id: '4',
    name: 'Pedro Santos',
    age: 30,
    bio: 'Chef de cozinha em formação. Amo experimentar novos sabores e bares diferentes.',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=500&fit=crop',
    interests: ['Gastronomia', 'Vinhos', 'Viagens'],
    isOnline: false,
  },
  {
    id: '5',
    name: 'Mariana Oliveira',
    age: 27,
    bio: 'Advogada de dia, DJ de eletrônica à noite. Viciada em café e festas.',
    photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=500&fit=crop',
    interests: ['Música Eletrônica', 'Café', 'Direito'],
    isOnline: true,
  },
]

export const mockBars: Bar[] = [
  {
    id: '1',
    name: 'The Blue Note',
    address: 'Rua Augusta, 1234 - São Paulo',
    distance: 0.3,
    photo: 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=600&h=400&fit=crop',
    usersOnline: 12,
    coordinates: { lat: -23.5505, lng: -46.6333 },
  },
  {
    id: '2',
    name: 'Neon Lounge',
    address: 'Av. Paulista, 567 - São Paulo',
    distance: 0.8,
    photo: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=600&h=400&fit=crop',
    usersOnline: 8,
    coordinates: { lat: -23.5614, lng: -46.6559 },
  },
  {
    id: '3',
    name: 'Cervejaria Artesanal',
    address: 'Rua Oscar Freire, 890 - São Paulo',
    distance: 1.2,
    photo: 'https://images.unsplash.com/photo-1538488881038-e252a119ace7?w=600&h=400&fit=crop',
    usersOnline: 15,
    coordinates: { lat: -23.5639, lng: -46.6744 },
  },
  {
    id: '4',
    name: 'Rooftop Sky Bar',
    address: 'Rua Haddock Lobo, 123 - São Paulo',
    distance: 1.5,
    photo: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=600&h=400&fit=crop',
    usersOnline: 20,
    coordinates: { lat: -23.5582, lng: -46.6697 },
  },
  {
    id: '5',
    name: 'Jazz & Blues Club',
    address: 'Rua da Consolação, 456 - São Paulo',
    distance: 2.0,
    photo: 'https://images.unsplash.com/photo-1485686531765-ba63b07845a7?w=600&h=400&fit=crop',
    usersOnline: 6,
    coordinates: { lat: -23.5547, lng: -46.6646 },
  },
]

export const mockMatches: Match[] = [
  {
    id: '1',
    users: ['current-user', '1'],
    createdAt: new Date('2024-01-15T20:30:00'),
    lastMessage: {
      id: 'm1',
      matchId: '1',
      senderId: '1',
      content: 'Oi! Adorei sua bio 😊',
      createdAt: new Date('2024-01-15T21:00:00'),
      read: false,
    },
  },
  {
    id: '2',
    users: ['current-user', '3'],
    createdAt: new Date('2024-01-14T22:15:00'),
    lastMessage: {
      id: 'm2',
      matchId: '2',
      senderId: 'current-user',
      content: 'Vamos pedir mais uma rodada?',
      createdAt: new Date('2024-01-14T23:30:00'),
      read: true,
    },
  },
]

export const mockMessages: Message[] = [
  {
    id: 'm1',
    matchId: '1',
    senderId: '1',
    content: 'Oi! Adorei sua bio 😊',
    createdAt: new Date('2024-01-15T21:00:00'),
    read: true,
  },
  {
    id: 'm2',
    matchId: '1',
    senderId: 'current-user',
    content: 'Obrigado! Você também parece muito legal!',
    createdAt: new Date('2024-01-15T21:05:00'),
    read: true,
  },
  {
    id: 'm3',
    matchId: '1',
    senderId: '1',
    content: 'O que você está bebendo?',
    createdAt: new Date('2024-01-15T21:10:00'),
    read: true,
  },
  {
    id: 'm4',
    matchId: '1',
    senderId: 'current-user',
    content: 'Um gin tônica! E você?',
    createdAt: new Date('2024-01-15T21:12:00'),
    read: true,
  },
  {
    id: 'm5',
    matchId: '1',
    senderId: '1',
    content: 'Cerveja artesanal daqui, muito boa! Você quer experimentar?',
    createdAt: new Date('2024-01-15T21:15:00'),
    read: false,
  },
]

export const currentUser: User = {
  id: 'current-user',
  name: 'Você',
  age: 25,
  bio: 'Explorando a vida noturna de SP',
  photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop',
  interests: ['Música', 'Drinks', 'Social'],
  isOnline: true,
}
