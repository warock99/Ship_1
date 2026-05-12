import { NextRequest, NextResponse } from 'next/server'
import { supabase, supabaseSignIn } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, barName, address, city, description, capacity, phone, category, photo, lat, lng } =
      await req.json()

    if (!name || !email || !password || !barName || !address) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando.' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'A senha deve ter pelo menos 6 caracteres.' }, { status: 400 })
    }

    // Cria usuário no Supabase Auth com metadata de bar
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, is_bar_owner: true },
    })

    if (authError) {
      if (authError.message?.toLowerCase().includes('already registered') ||
          authError.message?.toLowerCase().includes('already been registered')) {
        return NextResponse.json({ error: 'E-mail já cadastrado.' }, { status: 409 })
      }
      console.error('register-bar auth error', authError)
      return NextResponse.json({ error: 'Erro ao criar conta.' }, { status: 500 })
    }

    const ownerId = authData.user.id

    // Insere o dono do bar
    const { error: ownerError } = await supabase
      .from('ship_bar_owners')
      .insert({ id: ownerId, name, email })

    if (ownerError) {
      await supabase.auth.admin.deleteUser(ownerId)
      console.error('register-bar owner error', ownerError)
      return NextResponse.json({ error: 'Erro ao criar conta de bar.' }, { status: 500 })
    }

    // Insere o bar
    const { data: bar, error: barError } = await supabase
      .from('ship_bars')
      .insert({
        bar_owner_id: ownerId,
        owner_id: ownerId,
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

    // Login automático após cadastro
    const authRes = await supabaseSignIn(email, password)
    const session = await authRes.json()

    return NextResponse.json({
      user: { id: ownerId, name, email, isBarOwner: true },
      bar,
      refreshToken: session.refresh_token ?? null,
    })
  } catch (err) {
    console.error('register-bar error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
