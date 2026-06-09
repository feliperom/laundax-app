'use server'

import { createClient } from '@/lib/supabase/server'
import { rolSchema } from '@/lib/validations/rol'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createRol(data: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autorizado' }

  const { data: profile } = await supabase
    .from('profiles').select('franchise_id').eq('id', user.id).single()
  if (!profile?.franchise_id) return { error: 'Perfil sem franquia associada.' }

  const parsed = rolSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { items, ...rolData } = parsed.data

  const { data: rol, error: rolError } = await supabase
    .from('rols')
    .insert({ ...rolData, franchise_id: profile.franchise_id })
    .select('id').single()

  if (rolError || !rol) return { error: rolError?.message ?? 'Erro ao criar rol' }

  const { error: itemsError } = await supabase
    .from('rol_items')
    .insert(items.map((item) => ({ ...item, rol_id: rol.id })))

  if (itemsError) return { error: itemsError.message }

  revalidatePath('/dashboard/rols')
  redirect(`/dashboard/rols/${rol.id}`)
}
