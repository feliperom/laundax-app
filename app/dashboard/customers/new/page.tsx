import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'
import { CustomerForm } from '../CustomerForm'
import { createCustomer } from '@/app/actions/customers'

export const metadata: Metadata = {
  title: 'Novo Cliente',
}

export default async function NewCustomerPage() {
  const data = await getProfile()
  if (!data) redirect('/login')

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/customers"
          className="text-slate-400 hover:text-slate-200 transition-colors"
          aria-label="Voltar para Clientes"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Novo Cliente</h1>
          <p className="text-slate-400 mt-1">Cadastre um novo cliente.</p>
        </div>
      </div>
      <CustomerForm action={createCustomer} submitLabel="Criar Cliente" />
    </div>
  )
}
