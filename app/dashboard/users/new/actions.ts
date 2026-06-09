'use server'

import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const createUserSchema = z.object({
  email: z.string().email('E-mail inválido'),
  full_name: z.string().min(1, 'Nome é obrigatório'),
  password: z.string().min(8, 'Senha deve ter pelo menos 8 caracteres'),
  franchise_id: z.string().uuid('Franquia inválida').optional(),
  role: z.enum(['admin_master', 'franchisee']).default('franchisee'),
})

export async function createUser(prevState: any, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autorizado' }

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') return { error: 'Apenas o Admin Master pode criar usuários.' }

  const raw = {
    email: formData.get('email') as string,
    full_name: formData.get('full_name') as string,
    password: formData.get('password') as string,
    franchise_id: (formData.get('franchise_id') as string) || undefined,
    role: (formData.get('role') as 'admin_master' | 'franchisee') || 'franchisee',
  }

  const parsed = createUserSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const adminClient = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name, role: parsed.data.role },
  })

  if (createError || !newUser.user) return { error: createError?.message ?? 'Erro ao criar usuário' }

  if (parsed.data.franchise_id) {
    await adminClient
      .from('profiles')
      .update({ franchise_id: parsed.data.franchise_id })
      .eq('id', newUser.user.id)
  }

  revalidatePath('/dashboard/users')
  return { success: true, email: parsed.data.email }
}
