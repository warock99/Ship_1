import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { accessToken } = await req.json().catch(() => ({}))

    if (accessToken) {
      // Revoga a sessão no Supabase Auth
      await supabase.auth.admin.signOut(accessToken)
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('logout error', err)
    return NextResponse.json({ ok: true })
  }
}
