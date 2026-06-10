import { createClient } from '@/lib/supabase/server'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { getProfile } from '@/lib/supabase/cached-user'
import { redirect } from 'next/navigation'
import { FranchiseList } from '@/components/franchises/franchise-list'

export const metadata = {
  title: 'Franquias',
}

export default async function FranchisesPage() {
  const authData = await getProfile()
  if (!authData || authData.profile?.role !== 'admin_master') {
    redirect('/dashboard')
  }

  const supabase = await createClient()
  const { data: franchises } = await supabase
    .from('franchises')
    .select('id, name, created_at')
    .order('name', { ascending: true })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Franquias</h1>
          <p className="text-slate-500 mt-1">Gerencie as lojas do sistema.</p>
        </div>
        <Link
          href="/dashboard/franchises/new"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
        >
          <Plus aria-hidden className="size-5" />
          Nova Franquia
        </Link>
      </div>

      <FranchiseList franchises={franchises ?? []} />
    </div>
  )
}
