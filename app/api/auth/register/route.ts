import { NextRequest, NextResponse } from 'next/server'
import { supabase, supabaseSignIn } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, age, bio, interests } = await req.json()

    if (!name || !email || !password || !age) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando.' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'A senha deve ter pelo menos 6 caracteres.' }, { status: 400 })
    }

    // Cria usuário no Supabase Auth (gerencia senha de forma segura)
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, is_bar_owner: false },
    })

    if (authError) {
      if (authError.message?.toLowerCase().includes('already registered') ||
          authError.message?.toLowerCase().includes('already been registered')) {
        return NextResponse.json({ error: 'E-mail já cadastrado.' }, { status: 409 })
      }
      console.error('register auth error', authError)
      return NextResponse.json({ error: 'Erro ao criar conta.' }, { status: 500 })
    }

    const userId = authData.user.id

    // Insere perfil na tabela ship_users com o mesmo ID do auth
    const { error: profileError } = await supabase
      .from('ship_users')
      .insert({
        id: userId,
        name,
        email,
        age: Number(age),
        bio: bio || '',
        interests: interests || [],
        is_bar_owner: false,
      })

    if (profileError) {
      // Reverte o usuário auth se o perfil falhar
      await supabase.auth.admin.deleteUser(userId)
      console.error('register profile error', profileError)
      return NextResponse.json({ error: 'Erro ao salvar perfil.' }, { status: 500 })
    }

    // Faz login automaticamente após cadastro para retornar o token
    const authRes = await supabaseSignIn(email, password)
    const session = await authRes.json()

    return NextResponse.json({
      user: {
        id: userId,
        name,
        email,
        age: Number(age),
        bio: bio || '',
        interests: interests || [],
        photo: '',
        isOnline: true,
      },
      refreshToken: session.refresh_token ?? null,
    })
  } catch (err) {
    console.error('register error', err)
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 })
  }
}
