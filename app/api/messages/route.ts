import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { matchId, senderId, content } = await req.json()
    if (!matchId || !senderId || !content?.trim()) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const result = await pool.query(
      `INSERT INTO ship_messages (match_id, sender_id, content)
       VALUES ($1, $2, $3)
       RETURNING id, match_id, sender_id, content, created_at, read`,
      [matchId, senderId, content.trim()]
    )

    const r = result.rows[0]
    return NextResponse.json({
      message: {
        id: r.id,
        matchId: r.match_id,
        senderId: r.sender_id,
        content: r.content,
        createdAt: r.created_at,
        read: r.read,
      },
    })
  } catch (err) {
    console.error('send message error', err)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
