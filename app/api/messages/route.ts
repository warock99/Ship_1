import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { matchId, senderId, content } = await req.json()
    if (!matchId || !senderId || !content?.trim()) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('ship_messages')
      .insert({ match_id: matchId, sender_id: senderId, content: content.trim() })
      .select('id, match_id, sender_id, content, created_at, read')
      .single()

    if (error || !data) {
      console.error('send message error', error)
      return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
    }

    return NextResponse.json({
      message: {
        id: data.id,
        matchId: data.match_id,
        senderId: data.sender_id,
        content: data.content,
        createdAt: data.created_at,
        read: data.read,
      },
    })
  } catch (err) {
    console.error('send message error', err)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
