import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'E-mail e senha são obrigatórios.' }, { status: 400 })
    }

    const { data: row, error } = await supabase
      .from('ship_bar_owners')
      .select('id, name, email, password_hash')
      .eq('email', email)
      .maybeSingle()

    if (error || !row) {
      return NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 })
    }

    const valid = await bcrypt.compare(password, row.password_hash)
    if (!valid) {
      return NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 })
    }

    const { data: bar } = await supabase
      .from('ship_bars')
      .select('id, name, address, city, description, capacity, phone, category, photo, lat, lng, is_open, users_online, ships_today, rating')
      .eq('bar_owner_id', row.id)
      .maybeSingle()

    return NextResponse.json({
      user: { id: row.id, name: row.name, email: row.email, isBarOwner: true },
      bar: bar ?? null,
    })
  } catch (err) {
    console.error('login-bar error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
