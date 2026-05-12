import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { barId, isOpen } = await req.json()
    if (!barId) {
      return NextResponse.json({ error: 'barId obrigatório.' }, { status: 400 })
    }

    const { error } = await supabase
      .from('ship_bars')
      .update({ is_open: isOpen })
      .eq('id', barId)

    if (error) {
      console.error('toggle bar error', error)
      return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('toggle bar error', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
