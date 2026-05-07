import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop'

export async function POST(req: NextRequest) {
  try {
    const { likerId, likedId, barId } = await req.json()
    if (!likerId || !likedId) return NextResponse.json({ error: 'Parâmetros faltando.' }, { status: 400 })

    await pool.query(
      `INSERT INTO ship_likes (liker_id, liked_id, bar_id) VALUES ($1, $2, $3)
       ON CONFLICT (liker_id, liked_id) DO NOTHING`,
      [likerId, likedId, barId || null]
    )

    const mutual = await pool.query(
      'SELECT id FROM ship_likes WHERE liker_id = $1 AND liked_id = $2',
      [likedId, likerId]
    )

    if (mutual.rows.length === 0) {
      return NextResponse.json({ isMatch: false })
    }

    const existing = await pool.query(
      `SELECT id FROM ship_matches
       WHERE (user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1)`,
      [likerId, likedId]
    )

    let matchId: string
    if (existing.rows.length > 0) {
      matchId = existing.rows[0].id
    } else {
      const match = await pool.query(
        `INSERT INTO ship_matches (user1_id, user2_id) VALUES ($1, $2) RETURNING id`,
        [likerId, likedId]
      )
      matchId = match.rows[0].id
    }

    const otherUserResult = await pool.query(
      'SELECT id, name, age, bio, photo, interests FROM ship_users WHERE id = $1',
      [likedId]
    )
    const otherUser = otherUserResult.rows[0]
      ? {
          id: otherUserResult.rows[0].id,
          name: otherUserResult.rows[0].name,
          age: otherUserResult.rows[0].age,
          bio: otherUserResult.rows[0].bio || '',
          photo: otherUserResult.rows[0].photo || DEFAULT_PHOTO,
          interests: otherUserResult.rows[0].interests || [],
          isOnline: true,
        }
      : null

    return NextResponse.json({ isMatch: true, matchId, otherUser })
  } catch (err) {
    console.error('like error', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
