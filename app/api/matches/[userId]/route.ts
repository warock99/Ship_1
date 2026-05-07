import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await params

    const result = await pool.query(
      `SELECT m.id, m.user1_id, m.user2_id, m.created_at,
              u.id as other_id, u.name, u.age, u.bio, u.photo, u.interests
       FROM ship_matches m
       JOIN ship_users u ON u.id = CASE WHEN m.user1_id = $1 THEN m.user2_id ELSE m.user1_id END
       WHERE m.user1_id = $1 OR m.user2_id = $1
       ORDER BY m.created_at DESC`,
      [userId]
    )

    const matches = result.rows.map((row) => ({
      id: row.id,
      users: [row.user1_id, row.user2_id] as [string, string],
      createdAt: row.created_at,
      otherUser: {
        id: row.other_id,
        name: row.name,
        age: row.age,
        bio: row.bio || '',
        photo: row.photo || DEFAULT_PHOTO,
        interests: row.interests || [],
        isOnline: true,
      },
    }))

    return NextResponse.json({ matches })
  } catch (err) {
    console.error('matches error', err)
    return NextResponse.json({ matches: [] }, { status: 500 })
  }
}
