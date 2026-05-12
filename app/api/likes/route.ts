import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop'

export async function POST(req: NextRequest) {
  try {
    const { likerId, likedId, barId } = await req.json()
    if (!likerId || !likedId) {
      return NextResponse.json({ error: 'Parâmetros faltando.' }, { status: 400 })
    }

    await supabase
      .from('ship_likes')
      .upsert(
        { liker_id: likerId, liked_id: likedId, bar_id: barId ?? null },
        { onConflict: 'liker_id,liked_id', ignoreDuplicates: true }
      )

    const { data: mutual } = await supabase
      .from('ship_likes')
      .select('id')
      .eq('liker_id', likedId)
      .eq('liked_id', likerId)
      .maybeSingle()

    if (!mutual) {
      return NextResponse.json({ isMatch: false })
    }

    const { data: existing } = await supabase
      .from('ship_matches')
      .select('id')
      .or(`and(user1_id.eq.${likerId},user2_id.eq.${likedId}),and(user1_id.eq.${likedId},user2_id.eq.${likerId})`)
      .maybeSingle()

    let matchId: string
    if (existing) {
      matchId = existing.id
    } else {
      const { data: match, error: matchError } = await supabase
        .from('ship_matches')
        .insert({ user1_id: likerId, user2_id: likedId })
        .select('id')
        .single()

      if (matchError || !match) {
        console.error('match create error', matchError)
        return NextResponse.json({ error: 'Erro ao criar match.' }, { status: 500 })
      }
      matchId = match.id
    }

    const { data: otherUserRow } = await supabase
      .from('ship_users')
      .select('id, name, age, bio, photo, interests')
      .eq('id', likedId)
      .single()

    const otherUser = otherUserRow
      ? {
          id: otherUserRow.id,
          name: otherUserRow.name,
          age: otherUserRow.age,
          bio: otherUserRow.bio || '',
          photo: otherUserRow.photo || DEFAULT_PHOTO,
          interests: otherUserRow.interests || [],
          isOnline: true,
        }
      : null

    return NextResponse.json({ isMatch: true, matchId, otherUser })
  } catch (err) {
    console.error('like error', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
