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
      .upsert(
        { user_id: userId, bar_id: barId, checked_in_at: new Date().toISOString() },
        { onConflict: 'user_id,bar_id' }
      )

    if (error) {
      console.error('checkin error', error)
      return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('checkin error', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
