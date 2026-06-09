import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Pencil } from 'lucide-react'
import { notFound, redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'
import { getCustomerById, getAddressesByCustomer } from '@/app/actions/customers'
import { AddressSection } from './AddressSection'

export const metadata: Metadata = {
  title: 'Detalhes do Cliente',
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const data = await getProfile()
  if (!data) redirect('/login')

  const [customer, addresses] = await Promise.all([
    getCustomerById(id),
    getAddressesByCustomer(id),
  ])

  if (!customer) notFound()

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/customers"
          className="text-slate-400 hover:text-slate-200 transition-colors"
          aria-label="Voltar para Clientes"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">{customer.name}</h1>
          <div className="flex items-center gap-4 mt-1">
            {customer.phone && (
              <span className="text-sm text-slate-400">{customer.phone}</span>
            )}
            {customer.email && (
              <span className="text-sm text-slate-400">{customer.email}</span>
            )}
          </div>
        </div>
        <Link
          href={`/dashboard/customers/${id}/edit`}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 text-slate-300 hover:text-white hover:border-white/20 transition-all text-sm"
          aria-label={`Editar ${customer.name}`}
        >
          <Pencil size={14} /> Editar
        </Link>
      </div>

      <AddressSection customerId={id} initialAddresses={addresses} />
    </div>
  )
}
