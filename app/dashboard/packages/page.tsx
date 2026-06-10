import Link from 'next/link'
import type { Metadata } from 'next'
import { PlusIcon } from '@heroicons/react/24/solid'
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
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Pacotes</h1>
          <p className="text-slate-500 mt-1 font-medium">Gerencie os planos de serviço.</p>
        </div>
        <Link
          href="/dashboard/packages/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary/90 px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors"
        >
          <PlusIcon className="w-5 h-5" /> Novo Pacote
        </Link>
      </div>

      <PackageList packages={packages} />
    </div>
  )
}
