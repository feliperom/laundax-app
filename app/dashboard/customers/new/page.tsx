import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'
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

  let franchises: { id: string; name: string }[] = []
  if (data.profile?.role === 'admin_master') {
    const { createClient } = await import('@/lib/supabase/server')
    const supabase = await createClient()
    const { data: list } = await supabase.from('franchises').select('id, name').order('name')
    franchises = list ?? []
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/customers"
          className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-lg hover:bg-slate-100"
          aria-label="Voltar para Clientes"
        >
          <ArrowLeftIcon className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Novo Cliente</h1>
          <p className="text-slate-500 mt-1 font-medium">Cadastre um novo cliente.</p>
        </div>
      </div>
      <CustomerForm 
        action={createCustomer} 
        submitLabel="Criar Cliente" 
        isAdmin={data.profile?.role === 'admin_master'}
        franchises={franchises}
      />
    </div>
  )
}
