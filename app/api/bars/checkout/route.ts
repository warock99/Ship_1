import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { userId, barId } = await req.json()
    if (!userId || !barId) {
      return NextResponse.json({ error: 'Parâmetros faltando.' }, { status: 400 })
    }

    const { error } = await supabase
      .from('ship_bar_checkins')
      .delete()
      .eq('user_id', userId)
      .eq('bar_id', barId)

    if (error) {
      console.error('checkout error', error)
      return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('checkout error', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
