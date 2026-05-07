import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { userId, barId } = await req.json()
    if (!userId || !barId) return NextResponse.json({ error: 'Parâmetros faltando.' }, { status: 400 })

    await pool.query(
      `INSERT INTO ship_bar_checkins (user_id, bar_id) VALUES ($1, $2)
       ON CONFLICT (user_id, bar_id) DO UPDATE SET checked_in_at = NOW()`,
      [userId, barId]
    )
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('checkin error', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
