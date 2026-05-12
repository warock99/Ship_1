import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await params

    const { data: matchRows, error } = await supabase
      .from('ship_matches')
      .select('id, user1_id, user2_id, created_at')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('matches error', error)
      return NextResponse.json({ matches: [] }, { status: 500 })
    }

    if (!matchRows || matchRows.length === 0) {
      return NextResponse.json({ matches: [] })
    }

    const otherUserIds = matchRows.map((m) =>
      m.user1_id === userId ? m.user2_id : m.user1_id
    )

    const { data: usersData, error: usersError } = await supabase
      .from('ship_users')
      .select('id, name, age, bio, photo, interests')
      .in('id', otherUserIds)

    if (usersError) {
      console.error('matches users error', usersError)
      return NextResponse.json({ matches: [] }, { status: 500 })
    }

    const userMap = new Map((usersData ?? []).map((u) => [u.id, u]))

    const matches = matchRows.map((m) => {
      const otherId = m.user1_id === userId ? m.user2_id : m.user1_id
      const u = userMap.get(otherId)
      return {
        id: m.id,
        users: [m.user1_id, m.user2_id] as [string, string],
        createdAt: m.created_at,
        otherUser: u
          ? {
              id: u.id,
              name: u.name,
              age: u.age,
              bio: u.bio || '',
              photo: u.photo || DEFAULT_PHOTO,
              interests: u.interests || [],
              isOnline: true,
            }
          : null,
      }
    })

    return NextResponse.json({ matches })
  } catch (err) {
    console.error('matches error', err)
    return NextResponse.json({ matches: [] }, { status: 500 })
  }
}
