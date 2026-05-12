import { NextRequest, NextResponse } from 'next/server'
import { supabaseRefreshToken } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { refreshToken } = await req.json()

    if (!refreshToken) {
      return NextResponse.json({ error: 'Token não fornecido.' }, { status: 400 })
    }

    const res = await supabaseRefreshToken(refreshToken)
    const data = await res.json()

    if (!res.ok) {
      return NextResponse.json({ error: 'Sessão expirada.' }, { status: 401 })
    }

    return NextResponse.json({
      ok: true,
      userId: data.user?.id,
      refreshToken: data.refresh_token,
    })
  } catch (err) {
    console.error('verify error', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
