import Link from 'next/link'
import type { Metadata } from 'next'
import { Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'
import { getCustomers } from '@/app/actions/customers'
import { CustomerList } from './CustomerList'

export const metadata: Metadata = {
  title: 'Clientes',
}

export default async function CustomersPage() {
  const data = await getProfile()
  if (!data) redirect('/login')

  const customers = await getCustomers()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Clientes</h1>
          <p className="text-slate-400 mt-1">Gerencie sua base de clientes.</p>
        </div>
        <Link
          href="/dashboard/customers/new"
          className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all shadow-lg shadow-indigo-600/25"
        >
          <Plus size={16} /> Novo Cliente
        </Link>
      </div>
      <CustomerList customers={customers} />
    </div>
  )
}
