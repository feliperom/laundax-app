'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { passwordSchema } from '@/lib/validations/auth'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const name = formData.get('full_name') as string

  if (!name || name.trim() === '') {
    return { error: 'O nome não pode estar vazio.' }
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: updated, error } = await supabase
    .from('profiles')
    .update({ full_name: name.trim() })
    .eq('id', user.id)
    .select('id')

  if (error) {
    return { error: 'Erro ao atualizar o perfil: ' + error.message }
  }

  if (!updated || updated.length === 0) {
    return { error: 'Não foi possível atualizar o perfil. Tente novamente ou contate o suporte.' }
  }

  revalidatePath('/dashboard/profile')
  revalidatePath('/dashboard') // updates the greeting
  return { success: true }
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient()

  const parsed = passwordSchema.safeParse(formData.get('password'))
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }
  const password = parsed.data

  const { error } = await supabase.auth.updateUser({
    password: password
  })

  if (error) {
    return { error: 'Erro ao atualizar a senha: ' + error.message }
  }

  return { success: true }
}
