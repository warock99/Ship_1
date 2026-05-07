import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=500&fit=crop'

export async function GET(req: NextRequest, { params }: { params: Promise<{ barId: string }> }) {
  try {
    const { barId } = await params
    const currentUserId = req.nextUrl.searchParams.get('currentUserId') || ''

    const result = await pool.query(
      `SELECT u.id, u.name, u.age, u.bio, u.photo, u.interests
       FROM ship_bar_checkins c
       JOIN ship_users u ON u.id = c.user_id
       WHERE c.bar_id = $1 AND u.id != $2
       ORDER BY c.checked_in_at DESC`,
      [barId, currentUserId]
    )

    const users = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      age: row.age,
      bio: row.bio || '',
      photo: row.photo || DEFAULT_PHOTO,
      interests: row.interests || [],
      isOnline: true,
    }))

    return NextResponse.json({ users })
  } catch (err) {
    console.error('bar users error', err)
    return NextResponse.json({ users: [] }, { status: 500 })
  }
}
