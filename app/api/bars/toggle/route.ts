import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { barId, isOpen } = await req.json()
    if (!barId) return NextResponse.json({ error: 'barId obrigatório.' }, { status: 400 })

    await pool.query('UPDATE ship_bars SET is_open = $1 WHERE id = $2', [isOpen, barId])
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('toggle bar error', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
