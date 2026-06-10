'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import { passwordSchema } from '@/lib/validations/auth'

const createUserSchema = z.object({
  email: z.string().email('E-mail inválido'),
  full_name: z.string().min(1, 'Nome é obrigatório'),
  password: passwordSchema,
  franchise_id: z.string().uuid('Franquia inválida').optional(),
  role: z.enum(['admin_master', 'franchisee']).default('franchisee'),
})

interface CreateUserState {
  error?: string
  success?: boolean
  email?: string
}

export async function createUser(
  _prevState: CreateUserState,
  formData: FormData
): Promise<CreateUserState> {
  try {
    await requireAdmin()
  } catch {
    return { error: 'Apenas o Admin Master pode criar usuários.' }
  }

  const raw = {
    email: formData.get('email'),
    full_name: formData.get('full_name'),
    password: formData.get('password'),
    franchise_id: formData.get('franchise_id') || undefined,
    role: formData.get('role') || 'franchisee',
  }

  const parsed = createUserSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const adminClient = createAdminClient()

  // O trigger handle_new_user lê full_name e role dos metadados
  const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name, role: parsed.data.role },
  })

  if (createError || !newUser.user) return { error: createError?.message ?? 'Erro ao criar usuário' }

  if (parsed.data.franchise_id) {
    const { error: linkError } = await adminClient
      .from('profiles')
      .update({ franchise_id: parsed.data.franchise_id })
      .eq('id', newUser.user.id)

    if (linkError) {
      // Sem vínculo de franquia o usuário ficaria inutilizável — desfaz a criação
      await adminClient.auth.admin.deleteUser(newUser.user.id)
      return { error: 'Erro ao vincular a franquia. O usuário não foi criado — tente novamente.' }
    }
  }

  revalidatePath('/dashboard/users')
  return { success: true, email: parsed.data.email }
}
