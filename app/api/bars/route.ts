import { NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET() {
  try {
    const result = await pool.query(
      `SELECT id, name, address, city, photo, lat, lng, is_open, users_online
       FROM ship_bars
       WHERE is_open = TRUE AND lat IS NOT NULL AND lng IS NOT NULL
       ORDER BY created_at DESC`
    )

    const bars = result.rows.map((row) => ({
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
