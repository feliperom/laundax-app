'use server'

import { requireProfile } from '@/lib/auth'
import { rolSchema } from '@/lib/validations/rol'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createRol(data: unknown) {
  const parsed = rolSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { supabase, isAdmin } = await requireProfile()

  let targetFranchiseId: string | undefined

  if (isAdmin) {
    if (!parsed.data.franchise_id) return { error: 'Selecione a franquia para lançar este Rol.' }
    targetFranchiseId = parsed.data.franchise_id
  } else {
    // O rol pertence à franquia do cliente (RLS garante que o franqueado
    // só enxerga clientes da própria franquia)
    const { data: customer } = await supabase
      .from('customers').select('franchise_id').eq('id', parsed.data.customer_id).single()

    if (!customer?.franchise_id) return { error: 'Cliente inválido ou sem franquia associada.' }
    targetFranchiseId = customer.franchise_id
  }

  // Congela o preço do pacote no momento do lançamento (busca server-side,
  // nunca confiar em preço vindo do cliente)
  const { data: selectedPackage } = await supabase
    .from('packages')
    .select('price_cents')
    .eq('id', parsed.data.package_id)
    .single()

  if (!selectedPackage) return { error: 'Pacote inválido ou inativo.' }

  const { items, franchise_id: _franchiseId, ...rolData } = parsed.data

  const { data: rol, error: rolError } = await supabase
    .from('rols')
    .insert({
      ...rolData,
      franchise_id: targetFranchiseId,
      price_cents: selectedPackage.price_cents,
    })
    .select('id').single()

  if (rolError || !rol) return { error: rolError?.message ?? 'Erro ao criar rol' }

  const { error: itemsError } = await supabase
    .from('rol_items')
    .insert(items.map((item) => ({ ...item, rol_id: rol.id })))

  if (itemsError) return { error: itemsError.message }

  revalidatePath('/dashboard/rols')
  redirect(`/dashboard/rols/${rol.id}`)
}
