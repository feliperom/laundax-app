'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { isForeignKeyViolation } from '@/lib/supabase/errors'
import { franchiseSchema } from '@/lib/validations/franchise'

export async function createFranchise(formData: FormData) {
  const result = franchiseSchema.safeParse({ name: formData.get('name') })
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('franchises').insert(result.data)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/franchises')
  return { success: true }
}

export async function updateFranchise(id: string, formData: FormData) {
  const result = franchiseSchema.safeParse({ name: formData.get('name') })
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('franchises').update(result.data).eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/franchises')
  return { success: true }
}

export async function deleteFranchise(id: string) {
  const { supabase } = await requireAdmin()

  // Bloqueia exclusão de franquia com operadores vinculados — o vínculo em
  // profiles não tem cascade e deixaria usuários órfãos
  const { count } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('franchise_id', id)

  if (count && count > 0) {
    return { error: 'Esta franquia possui usuários vinculados. Reatribua-os antes de excluir.' }
  }

  const { error } = await supabase.from('franchises').delete().eq('id', id)

  if (error) {
    if (isForeignKeyViolation(error)) {
      return { error: 'Esta franquia possui registros vinculados e não pode ser excluída.' }
    }
    return { error: error.message }
  }

  revalidatePath('/dashboard/franchises')
  return { success: true }
}
