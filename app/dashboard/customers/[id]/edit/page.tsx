import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'
import { notFound, redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'
import { getCustomerById, updateCustomer } from '@/app/actions/customers'
import { CustomerForm } from '../../CustomerForm'

export const metadata: Metadata = {
  title: 'Editar Cliente',
}

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const data = await getProfile()
  if (!data) redirect('/login')

  const customer = await getCustomerById(id)
  if (!customer) notFound()

  const isAdmin = data.profile?.role === 'admin_master'
  let franchises: { id: string; name: string }[] = []
  if (isAdmin) {
    const { createClient } = await import('@/lib/supabase/server')
    const supabase = await createClient()
    const { data: list } = await supabase.from('franchises').select('id, name').order('name')
    franchises = list ?? []
  }

  const updateWithId = updateCustomer.bind(null, id)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/dashboard/customers/${id}`}
          className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-lg hover:bg-slate-100"
          aria-label="Voltar para detalhes do cliente"
        >
          <ArrowLeftIcon className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Editar Cliente</h1>
          <p className="text-slate-500 mt-1 font-medium">{customer.name}</p>
        </div>
      </div>
      <CustomerForm
        action={updateWithId}
        initialData={{
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          franchiseId: customer.franchise_id,
        }}
        submitLabel="Salvar Alterações"
        isAdmin={isAdmin}
        franchises={franchises}
      />
    </div>
  )
}
