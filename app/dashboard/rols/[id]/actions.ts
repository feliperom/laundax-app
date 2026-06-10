'use server'

import { createClient } from '@/lib/supabase/server'
import { paymentSchema } from '@/lib/validations/rol'
import { revalidatePath } from 'next/cache'

export async function completeRol(rolId: string, paymentMethod: unknown) {
  const parsed = paymentSchema.safeParse({ payment_method: paymentMethod })
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const supabase = await createClient()

  // Acesso garantido por RLS: franqueado só enxerga rols da própria franquia
  const { data: rol, error: fetchError } = await supabase
    .from('rols')
    .select('id, status')
    .eq('id', rolId)
    .single()

  if (fetchError || !rol) {
    return { error: 'Rol não encontrado ou sem permissão.' }
  }

  if (rol.status === 'delivered') {
    return { error: 'Este rol já foi entregue e recebido.' }
  }

  const { error: updateError } = await supabase
    .from('rols')
    .update({
      status: 'delivered',
      payment_method: parsed.data.payment_method,
      payment_status: 'paid',
      paid_at: new Date().toISOString(),
      checked_out_at: rol.status === 'open' ? new Date().toISOString() : undefined,
    })
    .eq('id', rolId)

  if (updateError) {
    return { error: 'Erro ao registrar pagamento: ' + updateError.message }
  }

  revalidatePath('/dashboard/rols')
  revalidatePath(`/dashboard/rols/${rolId}`)

  return { success: true }
}
