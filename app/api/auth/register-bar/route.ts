import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import pool from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, barName, address, city, description, capacity, phone, category, photo, lat, lng } = await req.json()

    if (!name || !email || !password || !barName || !address) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando.' }, { status: 400 })
    }

    const existing = await pool.query('SELECT id FROM ship_users WHERE email = $1', [email])
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'E-mail já cadastrado.' }, { status: 409 })
    }

    const hash = await bcrypt.hash(password, 10)

    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const userResult = await client.query(
        `INSERT INTO ship_users (name, email, password_hash, age, bio, interests, is_bar_owner)
         VALUES ($1, $2, $3, 30, '', '{}', TRUE)
         RETURNING id`,
        [name, email, hash]
      )
      const userId = userResult.rows[0].id

      const barResult = await client.query(
        `INSERT INTO ship_bars (owner_id, name, address, city, description, capacity, phone, category, photo, lat, lng, is_open)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, FALSE)
         RETURNING id, name, address, city, description, capacity, phone, category, photo, lat, lng, is_open, users_online, ships_today, rating`,
        [userId, barName, address, city || '', description || '', capacity || '', phone || '', category || 'Bar', photo || '', lat || null, lng || null]
      )

      await client.query('COMMIT')

      const bar = barResult.rows[0]
      return NextResponse.json({
        user: { id: userId, name, email, isBarOwner: true },
        bar,
      })
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  } catch (err) {
    console.error('register-bar error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
