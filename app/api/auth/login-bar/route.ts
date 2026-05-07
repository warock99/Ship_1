import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import pool from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'E-mail e senha são obrigatórios.' }, { status: 400 })
    }

    const result = await pool.query(
      'SELECT id, name, email, password_hash, is_bar_owner FROM ship_users WHERE email = $1',
      [email]
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 })
    }

    const row = result.rows[0]

    if (!row.is_bar_owner) {
      return NextResponse.json({ error: 'Essa conta não é de um bar. Use o login de pessoa.' }, { status: 403 })
    }

    const valid = await bcrypt.compare(password, row.password_hash)
    if (!valid) {
      return NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 })
    }

    const barResult = await pool.query(
      `SELECT id, name, address, city, description, capacity, phone, category, photo, lat, lng, is_open, users_online, ships_today, rating
       FROM ship_bars WHERE owner_id = $1 LIMIT 1`,
      [row.id]
    )

    const bar = barResult.rows[0] || null

    return NextResponse.json({
      user: { id: row.id, name: row.name, email: row.email, isBarOwner: true },
      bar,
    })
  } catch (err) {
    console.error('login-bar error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
