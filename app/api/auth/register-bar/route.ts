import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, barName, address, city, description, capacity, phone, category, photo, lat, lng } = await req.json()

    if (!name || !email || !password || !barName || !address) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando.' }, { status: 400 })
    }

    const { data: existing } = await supabase
      .from('ship_bar_owners')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ error: 'E-mail já cadastrado como bar.' }, { status: 409 })
    }

    const hash = await bcrypt.hash(password, 10)

    const { data: owner, error: ownerError } = await supabase
      .from('ship_bar_owners')
      .insert({ name, email, password_hash: hash })
      .select('id')
      .single()

    if (ownerError || !owner) {
      console.error('register-bar owner error', ownerError)
      return NextResponse.json({ error: 'Erro ao criar conta.' }, { status: 500 })
    }

    const { data: bar, error: barError } = await supabase
      .from('ship_bars')
      .insert({
        bar_owner_id: owner.id,
        owner_id: owner.id,
        name: barName,
        address,
        city: city || '',
        description: description || '',
        capacity: capacity || '',
        phone: phone || '',
        category: category || 'Bar',
        photo: photo || '',
        lat: lat ?? null,
        lng: lng ?? null,
        is_open: false,
      })
      .select('id, name, address, city, description, capacity, phone, category, photo, lat, lng, is_open, users_online, ships_today, rating')
      .single()

    if (barError || !bar) {
      console.error('register-bar bar error', barError)
      return NextResponse.json({ error: 'Erro ao cadastrar bar.' }, { status: 500 })
    }

    return NextResponse.json({
      user: { id: owner.id, name, email, isBarOwner: true },
      bar,
    })
  } catch (err) {
    console.error('register-bar error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
