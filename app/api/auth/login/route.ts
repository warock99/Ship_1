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
      'SELECT id, name, email, password_hash, age, bio, interests, photo, is_bar_owner FROM ship_users WHERE email = $1',
      [email]
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 })
    }

    const row = result.rows[0]

    if (row.is_bar_owner) {
      return NextResponse.json({ error: 'Use o login de bar para acessar essa conta.' }, { status: 403 })
    }

    const valid = await bcrypt.compare(password, row.password_hash)
    if (!valid) {
      return NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 })
    }

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      age: row.age,
      bio: row.bio,
      interests: row.interests,
      photo: row.photo || '',
      isOnline: true,
    }

    return NextResponse.json({ user })
  } catch (err) {
    console.error('login error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
