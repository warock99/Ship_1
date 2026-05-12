import { NextRequest, NextResponse } from 'next/server'
import { supabase, supabaseSignIn } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'E-mail e senha são obrigatórios.' }, { status: 400 })
    }

    // Autentica via Supabase Auth
    const authRes = await supabaseSignIn(email, password)
    const session = await authRes.json()

    if (!authRes.ok) {
      const msg = session?.error_description || session?.error || ''
      if (msg.toLowerCase().includes('invalid') || msg.toLowerCase().includes('credentials')) {
        return NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 })
      }
      return NextResponse.json({ error: 'Erro ao autenticar.' }, { status: 401 })
    }

    const authUser = session.user
    const isBarOwner = authUser?.user_metadata?.is_bar_owner === true

    if (!isBarOwner) {
      return NextResponse.json(
        { error: 'Esta conta não é de um bar. Use o login de usuário.' },
        { status: 403 }
      )
    }

    // Busca o bar deste dono
    const { data: bar } = await supabase
      .from('ship_bars')
      .select('id, name, address, city, description, capacity, phone, category, photo, lat, lng, is_open, users_online, ships_today, rating')
      .eq('bar_owner_id', authUser.id)
      .maybeSingle()

    return NextResponse.json({
      user: {
        id: authUser.id,
        name: authUser.user_metadata?.name || '',
        email: authUser.email,
        isBarOwner: true,
      },
      bar: bar ?? null,
      refreshToken: session.refresh_token ?? null,
    })
  } catch (err) {
    console.error('login-bar error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
