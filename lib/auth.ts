import { createClient } from '@/lib/supabase/server'

/**
 * Helpers de autenticação para server actions.
 * RLS é a última linha de defesa; estas checagens existem para
 * falhar cedo com mensagens claras (defesa em profundidade).
 */

export async function requireUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')
  return { supabase, user }
}

export async function requireProfile() {
  const { supabase, user } = await requireUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, franchise_id')
    .eq('id', user.id)
    .single()

  return {
    supabase,
    user,
    role: profile?.role,
    franchiseId: profile?.franchise_id,
    isAdmin: profile?.role === 'admin_master',
  }
}

export async function requireAdmin() {
  const context = await requireProfile()
  if (!context.isAdmin) throw new Error('Acesso negado')
  return context
}
