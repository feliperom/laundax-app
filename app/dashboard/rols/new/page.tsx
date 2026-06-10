import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { RolWizard } from '@/components/rols/rol-wizard'
import Link from 'next/link'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'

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

  const [customersRes, packagesRes, profileRes] = await Promise.all([
    supabase.from('customers').select('id, name, addresses(id, label, street, number, city)').order('name'),
    supabase.from('packages').select('id, name, price_cents').eq('active', true).order('name'),
    supabase.from('profiles').select('role').eq('id', user.id).single(),
  ])

  const isAdmin = profileRes.data?.role === 'admin_master'
  let franchises: { id: string; name: string }[] = []
  if (isAdmin) {
    const { data } = await supabase.from('franchises').select('id, name').order('name')
    franchises = data ?? []
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/rols"
          className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-lg hover:bg-slate-100"
          aria-label="Voltar para Rols"
        >
          <ArrowLeftIcon className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Novo Rol</h1>
          <p className="text-slate-500 mt-1 font-medium">Registre as peças do cliente passo a passo</p>
        </div>
      </div>
      <RolWizard
        customers={customersRes.data ?? []}
        packages={packagesRes.data ?? []}
        franchises={franchises}
        isAdmin={isAdmin}
        preselectedCustomerId={customer_id}
      />
    </div>
  )
}
