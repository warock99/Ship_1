import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop'

export async function GET(req: NextRequest, { params }: { params: Promise<{ barId: string }> }) {
  try {
    const { barId } = await params
    const currentUserId = req.nextUrl.searchParams.get('currentUserId') || ''

    const { data: checkins, error } = await supabase
      .from('ship_bar_checkins')
      .select('user_id, checked_in_at')
      .eq('bar_id', barId)
      .neq('user_id', currentUserId)
      .order('checked_in_at', { ascending: false })

    if (error) {
      console.error('bar users error', error)
      return NextResponse.json({ users: [] }, { status: 500 })
    }

    if (!checkins || checkins.length === 0) {
      return NextResponse.json({ users: [] })
    }

    const userIds = checkins.map((c) => c.user_id)

    const { data: usersData, error: usersError } = await supabase
      .from('ship_users')
      .select('id, name, age, bio, photo, interests')
      .in('id', userIds)

    if (usersError) {
      console.error('bar users fetch error', usersError)
      return NextResponse.json({ users: [] }, { status: 500 })
    }

    const userMap = new Map((usersData ?? []).map((u) => [u.id, u]))
    const users = checkins
      .map((c) => {
        const u = userMap.get(c.user_id)
        if (!u) return null
        return {
          id: u.id,
          name: u.name,
          age: u.age,
          bio: u.bio || '',
          photo: u.photo || DEFAULT_PHOTO,
          interests: u.interests || [],
          isOnline: true,
        }
      })
      .filter(Boolean)

    return NextResponse.json({ users })
  } catch (err) {
    console.error('bar users error', err)
    return NextResponse.json({ users: [] }, { status: 500 })
  }
}
