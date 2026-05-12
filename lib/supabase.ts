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

// Testa conexão lendo a tabela ship_users
export async function testConnection() {
  try {
    const { data, error } = await supabase.from('ship_users').select('id').limit(1)
    if (error) {
      console.error('[Supabase] Erro ao conectar:', error.message)
      return false
    }
    console.log('[Supabase] Conectado com sucesso. Exemplo de leitura:', data)
    return true
  } catch (err) {
    console.error('[Supabase] Exceção ao conectar:', err)
    return false
  }
}
