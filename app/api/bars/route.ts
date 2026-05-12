import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('ship_bars')
      .select('id, name, address, city, photo, lat, lng, is_open, users_online')
      .eq('is_open', true)
      .not('lat', 'is', null)
      .not('lng', 'is', null)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('bars fetch error', error)
      return NextResponse.json({ bars: [] }, { status: 500 })
    }

    const bars = (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      address: row.address,
      city: row.city || '',
      distance: 0,
      photo: row.photo || 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=600&h=400&fit=crop',
      usersOnline: row.users_online ?? 0,
      coordinates: { lat: parseFloat(row.lat), lng: parseFloat(row.lng) },
    }))

    return NextResponse.json({ bars })
  } catch (err) {
    console.error('bars fetch error', err)
    return NextResponse.json({ bars: [] }, { status: 500 })
  }
}
