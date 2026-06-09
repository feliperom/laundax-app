'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { customerSchema, addressSchema } from '@/lib/validations'

// Get the franchise_id for the current authenticated user
async function getFranchiseId() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const { data: profile } = await supabase
    .from('profiles')
    .select('franchise_id, role')
    .eq('id', user.id)
    .single()

  // Admin master can see all; for now they don't have a franchise_id
  return { supabase, franchiseId: profile?.franchise_id, role: profile?.role }
}

export async function getCustomers() {
  const { supabase, franchiseId, role } = await getFranchiseId()

  let query = supabase
    .from('customers')
    .select('id, name, phone, email, franchise_id, created_at')
    .order('name')

  // Franchisees only see their franchise's customers
  if (role !== 'admin_master' && franchiseId) {
    query = query.eq('franchise_id', franchiseId)
  }

  const { data } = await query
  return data ?? []
}

export async function getCustomerById(id: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('customers')
    .select('id, name, phone, email, franchise_id')
    .eq('id', id)
    .single()
  return data
}

export async function createCustomer(formData: FormData) {
  const raw = {
    name: formData.get('name'),
    phone: formData.get('phone') || undefined,
    email: formData.get('email') || undefined,
  }

  const parsed = customerSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const { supabase, franchiseId, role } = await getFranchiseId()

  if (role !== 'admin_master' && !franchiseId) {
    return { error: 'Franquia não configurada para este usuário.' }
  }

  const { error } = await supabase.from('customers').insert({
    ...parsed.data,
    franchise_id: franchiseId!,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/customers')
  redirect('/dashboard/customers')
}

export async function updateCustomer(id: string, formData: FormData) {
  const raw = {
    name: formData.get('name'),
    phone: formData.get('phone') || undefined,
    email: formData.get('email') || undefined,
  }

  const parsed = customerSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const { supabase, franchiseId, role } = await getFranchiseId()

  if (role !== 'admin_master') {
    const { data: customer } = await supabase.from('customers').select('franchise_id').eq('id', id).single()
    if (!customer || customer.franchise_id !== franchiseId) {
      return { error: 'Acesso negado ou cliente não encontrado.' }
    }
  }

  const { error } = await supabase
    .from('customers')
    .update(parsed.data)
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath(`/dashboard/customers/${id}`)
  revalidatePath('/dashboard/customers')
  redirect(`/dashboard/customers/${id}`)
}

export async function deleteCustomer(id: string) {
  const { supabase, franchiseId, role } = await getFranchiseId()

  if (role !== 'admin_master') {
    const { data: customer } = await supabase.from('customers').select('franchise_id').eq('id', id).single()
    if (!customer || customer.franchise_id !== franchiseId) {
      return { error: 'Acesso negado ou cliente não encontrado.' }
    }
  }

  const { error } = await supabase.from('customers').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/dashboard/customers')
  return { success: true }
}

// --- ADDRESSES ---

export async function getAddressesByCustomer(customerId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('addresses')
    .select('id, label, street, number, complement, neighborhood, city, state, zip_code')
    .eq('customer_id', customerId)
    .order('created_at')
  return data ?? []
}

export async function createAddress(customerId: string, formData: FormData) {
  const raw = {
    label: formData.get('label') || 'Principal',
    street: formData.get('street'),
    number: formData.get('number'),
    complement: formData.get('complement') || undefined,
    neighborhood: formData.get('neighborhood') || undefined,
    city: formData.get('city'),
    state: formData.get('state'),
    zip_code: formData.get('zip_code'),
  }

  const parsed = addressSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('addresses').insert({
    ...parsed.data,
    customer_id: customerId,
  })

  if (error) return { error: error.message }

  revalidatePath(`/dashboard/customers/${customerId}`)
  return { success: true }
}

export async function deleteAddress(id: string, customerId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('addresses').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath(`/dashboard/customers/${customerId}`)
  return { success: true }
}
