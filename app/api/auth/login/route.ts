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

    if (isBarOwner) {
      return NextResponse.json(
        { error: 'Esta conta é de um bar. Use o login de bar.' },
        { status: 403 }
      )
    }

    // Busca perfil completo do usuário
    const { data: profile, error: profileError } = await supabase
      .from('ship_users')
      .select('id, name, email, age, bio, interests, photo')
      .eq('id', authUser.id)
      .maybeSingle()

    if (profileError || !profile) {
      console.error('login profile error', profileError)
      return NextResponse.json({ error: 'Perfil não encontrado.' }, { status: 404 })
    }

    return NextResponse.json({
      user: {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        age: profile.age,
        bio: profile.bio || '',
        interests: profile.interests || [],
        photo: profile.photo || '',
        isOnline: true,
      },
      refreshToken: session.refresh_token ?? null,
    })
  } catch (err) {
    console.error('login error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
