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
      .from('ship_users')
      .select('id, name, email, password_hash, age, bio, interests, photo, is_bar_owner')
      .eq('email', email)
      .maybeSingle()

    if (error || !row) {
      return NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 })
    }

    if (row.is_bar_owner) {
      return NextResponse.json({ error: 'Use o login de bar para acessar essa conta.' }, { status: 403 })
    }

    const valid = await bcrypt.compare(password, row.password_hash)
    if (!valid) {
      return NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 })
    }

    return NextResponse.json({
      user: {
        id: row.id,
        name: row.name,
        email: row.email,
        age: row.age,
        bio: row.bio,
        interests: row.interests,
        photo: row.photo || '',
        isOnline: true,
      },
    })
  } catch (err) {
    console.error('login error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
