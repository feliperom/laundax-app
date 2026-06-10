import Link from 'next/link'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'
import { FranchiseForm } from '../FranchiseForm'
import { getProfile } from '@/lib/supabase/cached-user'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Nova Franquia | Laundax',
}

export default async function NewFranchisePage() {
  const authData = await getProfile()
  if (!authData || authData.profile?.role !== 'admin_master') {
    redirect('/dashboard')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/franchises"
          className="text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-100"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Nova Franquia</h1>
          <p className="text-slate-500 mt-1">Cadastre uma nova loja para a rede.</p>
        </div>
      </div>

      <FranchiseForm />
    </div>
  )
}
