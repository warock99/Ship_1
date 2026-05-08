import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const { matchId } = await params

    const result = await pool.query(
      `SELECT id, match_id, sender_id, content, created_at, read
       FROM ship_messages
       WHERE match_id = $1
       ORDER BY created_at ASC`,
      [matchId]
    )

    return NextResponse.json({
      messages: result.rows.map((r) => ({
        id: r.id,
        matchId: r.match_id,
        senderId: r.sender_id,
        content: r.content,
        createdAt: r.created_at,
        read: r.read,
      })),
    })
  } catch (err) {
    console.error('get messages error', err)
    return NextResponse.json({ messages: [] }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const { matchId } = await params
    const { readerId } = await req.json()

    await pool.query(
      `UPDATE ship_messages
       SET read = TRUE
       WHERE match_id = $1 AND sender_id != $2 AND read = FALSE`,
      [matchId, readerId]
    )

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('mark read error', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
