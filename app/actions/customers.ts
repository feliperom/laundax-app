'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireProfile } from '@/lib/auth'
import { isForeignKeyViolation } from '@/lib/supabase/errors'
import { customerSchema, addressSchema } from '@/lib/validations'
import { CUSTOMERS_PAGE_SIZE, type CustomerListItem } from '@/lib/customers'

export async function getCustomers(page = 1) {
  const { supabase, franchiseId, isAdmin } = await requireProfile()

  const from = (page - 1) * CUSTOMERS_PAGE_SIZE
  let query = supabase
    .from('customers')
    .select('id, name, phone, email, franchise_id, created_at, franchises(name)', { count: 'exact' })
    .order('name')
    .range(from, from + CUSTOMERS_PAGE_SIZE - 1)

  // Franchisees only see their franchise's customers
  if (!isAdmin && franchiseId) {
    query = query.eq('franchise_id', franchiseId)
  }

  const { data, count } = await query
  return {
    customers: (data ?? []) as unknown as CustomerListItem[],
    total: count ?? 0,
  }
}

export async function getCustomerById(id: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('customers')
    .select('id, name, phone, email, franchise_id, franchises(name)')
    .eq('id', id)
    .single()
  return data as
    | (Omit<CustomerListItem, 'created_at'> & { franchises: { name: string } | null })
    | null
}

export async function createCustomer(formData: FormData) {
  const raw = {
    name: formData.get('name'),
    phone: formData.get('phone') || undefined,
    email: formData.get('email') || undefined,
    franchise_id: formData.get('franchise_id') || undefined,
  }

  const parsed = customerSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const { supabase, franchiseId, isAdmin } = await requireProfile()

  let targetFranchiseId = franchiseId
  if (isAdmin) {
    if (!parsed.data.franchise_id) return { error: 'Admin Master deve selecionar uma franquia.' }
    targetFranchiseId = parsed.data.franchise_id
  } else if (!targetFranchiseId) {
    return { error: 'Franquia não configurada para este usuário.' }
  }

  const { error } = await supabase.from('customers').insert({
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    franchise_id: targetFranchiseId,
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
    franchise_id: formData.get('franchise_id') || undefined,
  }

  const parsed = customerSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const { supabase, franchiseId, isAdmin } = await requireProfile()

  if (!isAdmin) {
    const { data: customer } = await supabase.from('customers').select('franchise_id').eq('id', id).single()
    if (!customer || customer.franchise_id !== franchiseId) {
      return { error: 'Acesso negado ou cliente não encontrado.' }
    }
  }

  // Somente admin pode mover o cliente de microfranquia
  const { franchise_id: requestedFranchiseId, ...customerData } = parsed.data
  const updatePayload = isAdmin && requestedFranchiseId
    ? { ...customerData, franchise_id: requestedFranchiseId }
    : customerData

  const { error } = await supabase
    .from('customers')
    .update(updatePayload)
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath(`/dashboard/customers/${id}`)
  revalidatePath('/dashboard/customers')
  redirect(`/dashboard/customers/${id}`)
}

export async function deleteCustomer(id: string) {
  const { supabase, franchiseId, isAdmin } = await requireProfile()

  if (!isAdmin) {
    const { data: customer } = await supabase.from('customers').select('franchise_id').eq('id', id).single()
    if (!customer || customer.franchise_id !== franchiseId) {
      return { error: 'Acesso negado ou cliente não encontrado.' }
    }
  }

  const { error } = await supabase.from('customers').delete().eq('id', id)
  if (error) {
    if (isForeignKeyViolation(error)) {
      return { error: 'Este cliente possui rols registrados e não pode ser excluído.' }
    }
    return { error: error.message }
  }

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
