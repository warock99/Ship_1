import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { userId, barId } = await req.json()
    if (!userId || !barId) return NextResponse.json({ error: 'Parâmetros faltando.' }, { status: 400 })

    await pool.query(
      'DELETE FROM ship_bar_checkins WHERE user_id = $1 AND bar_id = $2',
      [userId, barId]
    )
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('checkout error', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
