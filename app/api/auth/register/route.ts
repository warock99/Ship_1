import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import pool from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, age, bio, interests } = await req.json()

    if (!name || !email || !password || !age) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando.' }, { status: 400 })
    }

    const existing = await pool.query('SELECT id FROM ship_users WHERE email = $1', [email])
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'E-mail já cadastrado.' }, { status: 409 })
    }

    const hash = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO ship_users (name, email, password_hash, age, bio, interests, is_bar_owner)
       VALUES ($1, $2, $3, $4, $5, $6, FALSE)
       RETURNING id, name, email, age, bio, interests, photo`,
      [name, email, hash, age, bio || '', interests || []]
    )

    const user = result.rows[0]
    return NextResponse.json({ user })
  } catch (err) {
    console.error('register error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
