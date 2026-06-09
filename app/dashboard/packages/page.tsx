import Link from 'next/link'
import type { Metadata } from 'next'
import { Plus } from 'lucide-react'
import { getPackages } from '@/app/actions/packages'
import { PackageList } from './PackageList'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'

export const metadata: Metadata = {
  title: 'Pacotes',
}

export default async function PackagesPage() {
  const data = await getProfile()
  if (!data) redirect('/login')
  if (data.profile?.role !== 'admin_master') redirect('/dashboard')

  const packages = await getPackages()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Pacotes</h1>
          <p className="text-slate-400 mt-1">Gerencie os planos de serviço.</p>
        </div>
        <Link
          href="/dashboard/packages/new"
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-colors"
        >
          <Plus size={16} /> Novo Pacote
        </Link>
      </div>

      <PackageList packages={packages} />
    </div>
  )
}
