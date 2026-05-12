import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const { matchId } = await params

    const { data, error } = await supabase
      .from('ship_messages')
      .select('id, match_id, sender_id, content, created_at, read')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('get messages error', error)
      return NextResponse.json({ messages: [] }, { status: 500 })
    }

    return NextResponse.json({
      messages: (data ?? []).map((r) => ({
        id: r.id,
        matchId: r.match_id,
        senderId: r.sender_id,
        content: r.content,
        createdAt: r.created_at,
        read: r.read,
      })),
    })
  } catch (err) {
    console.error('get messages error', err)
    return NextResponse.json({ messages: [] }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const { matchId } = await params
    const { readerId } = await req.json()

    const { error } = await supabase
      .from('ship_messages')
      .update({ read: true })
      .eq('match_id', matchId)
      .neq('sender_id', readerId)
      .eq('read', false)

    if (error) {
      console.error('mark read error', error)
      return NextResponse.json({ error: 'Failed' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('mark read error', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
