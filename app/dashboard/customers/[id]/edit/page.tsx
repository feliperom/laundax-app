import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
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

  const updateWithId = updateCustomer.bind(null, id)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/dashboard/customers/${id}`}
          className="text-slate-400 hover:text-slate-200 transition-colors"
          aria-label="Voltar para detalhes do cliente"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Editar Cliente</h1>
          <p className="text-slate-400 mt-1">{customer.name}</p>
        </div>
      </div>
      <CustomerForm
        action={updateWithId}
        defaultValues={customer}
        submitLabel="Salvar Alterações"
      />
    </div>
  )
}
