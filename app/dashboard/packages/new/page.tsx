import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { PackageForm } from '../PackageForm'
import { createPackage } from '@/app/actions/packages'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'

export const metadata: Metadata = {
  title: 'Novo Pacote',
}

export default async function NewPackagePage() {
  const data = await getProfile()
  if (!data) redirect('/login')
  if (data.profile?.role !== 'admin_master') redirect('/dashboard')

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/packages"
          className="text-slate-400 hover:text-slate-200 transition-colors"
          aria-label="Voltar para Pacotes"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Novo Pacote</h1>
          <p className="text-slate-400 mt-1">Crie um novo plano de serviço.</p>
        </div>
      </div>
      <PackageForm action={createPackage} submitLabel="Criar Pacote" />
    </div>
  )
}
