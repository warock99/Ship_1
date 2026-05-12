import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('[Supabase] SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não configurados.')
}

export const supabase = createClient(supabaseUrl!, supabaseKey!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

// ── Auth helpers (server-side, using service role key) ────────────────────────

export async function supabaseSignIn(email: string, password: string) {
  const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': supabaseKey!,
      'Authorization': `Bearer ${supabaseKey!}`,
    },
    body: JSON.stringify({ email, password }),
  })
  return res
}

export async function supabaseRefreshToken(refreshToken: string) {
  const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': supabaseKey!,
      'Authorization': `Bearer ${supabaseKey!}`,
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
  return res
}
