import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { RolWizard } from '@/components/rols/rol-wizard'

export const metadata = { title: 'Novo Rol — Laundax' }

export default async function NewRolPage({
  searchParams,
}: {
  searchParams: Promise<{ customer_id?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { customer_id } = await searchParams

  const [customersRes, packagesRes] = await Promise.all([
    supabase.from('customers').select('id, name, addresses(id, label, street, number, city)').order('name'),
    supabase.from('packages').select('id, name, price_cents').eq('active', true).order('name'),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Novo Rol</h1>
        <p className="text-slate-400 mt-1">Registre as peças do cliente passo a passo</p>
      </div>
      <RolWizard
        customers={customersRes.data ?? []}
        packages={packagesRes.data ?? []}
        preselectedCustomerId={customer_id}
      />
    </div>
  )
}
