'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { packageSchema } from '@/lib/validations'

async function getAdminClient() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin_master') throw new Error('Acesso negado')
  return supabase
}

export async function createPackage(formData: FormData) {
  const raw = {
    name: formData.get('name'),
    description: formData.get('description') || undefined,
    price_cents: Number(formData.get('price_cents')),
    active: formData.get('active') === 'on',
  }

  const parsed = packageSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await getAdminClient()
  const { error } = await supabase.from('packages').insert(parsed.data)
  if (error) return { error: error.message }

  revalidatePath('/dashboard/packages')
  redirect('/dashboard/packages')
}

export async function updatePackage(id: string, formData: FormData) {
  const raw = {
    name: formData.get('name'),
    description: formData.get('description') || undefined,
    price_cents: Number(formData.get('price_cents')),
    active: formData.get('active') === 'on',
  }

  const parsed = packageSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await getAdminClient()
  const { error } = await supabase
    .from('packages')
    .update(parsed.data)
    .eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/dashboard/packages')
  redirect('/dashboard/packages')
}

export async function deletePackage(id: string) {
  const supabase = await getAdminClient()
  const { error } = await supabase.from('packages').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/dashboard/packages')
  return { success: true }
}

export async function getPackages() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('packages')
    .select('id, name, description, price_cents, active, created_at')
    .order('created_at', { ascending: false })

  if (error) return []
  return data ?? []
}

export async function getPackageById(id: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('packages')
    .select('id, name, description, price_cents, active')
    .eq('id', id)
    .single()
  return data
}
