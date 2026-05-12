import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, age, bio, interests } = await req.json()

    if (!name || !email || !password || !age) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando.' }, { status: 400 })
    }

    const { data: existing } = await supabase
      .from('ship_users')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ error: 'E-mail já cadastrado.' }, { status: 409 })
    }

    const hash = await bcrypt.hash(password, 10)

    const { data, error } = await supabase
      .from('ship_users')
      .insert({
        name,
        email,
        password_hash: hash,
        age,
        bio: bio || '',
        interests: interests || [],
        is_bar_owner: false,
      })
      .select('id, name, email, age, bio, interests, photo')
      .single()

    if (error) {
      console.error('register error', error)
      return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
    }

    return NextResponse.json({ user: data })
  } catch (err) {
    console.error('register error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
