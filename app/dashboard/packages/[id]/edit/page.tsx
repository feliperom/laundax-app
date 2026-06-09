import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { notFound, redirect } from 'next/navigation'
import { PackageForm } from '../../PackageForm'
import { getPackageById, updatePackage } from '@/app/actions/packages'
import { getProfile } from '@/lib/supabase/cached-user'

export const metadata: Metadata = {
  title: 'Editar Pacote',
}

export default async function EditPackagePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const data = await getProfile()
  if (!data) redirect('/login')
  if (data.profile?.role !== 'admin_master') redirect('/dashboard')

  const pkg = await getPackageById(id)
  if (!pkg) notFound()

  const updateWithId = updatePackage.bind(null, id)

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
          <h1 className="text-2xl font-bold text-white">Editar Pacote</h1>
          <p className="text-slate-400 mt-1">{pkg.name}</p>
        </div>
      </div>
      <PackageForm
        action={updateWithId}
        defaultValues={pkg}
        submitLabel="Salvar Alterações"
      />
    </div>
  )
}
