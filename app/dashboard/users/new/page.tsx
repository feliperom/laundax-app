import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { UserCreateForm } from '@/components/users/user-create-form'
import Link from 'next/link'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'

export const metadata = { title: 'Novo Usuário — Laundax' }

export default async function NewUserPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') redirect('/')

  const { data: franchises } = await supabase
    .from('franchises').select('id, name').order('name')

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/users"
          className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-lg hover:bg-slate-100"
          aria-label="Voltar para Usuários"
        >
          <ArrowLeftIcon className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Novo Usuário</h1>
          <p className="text-slate-500 mt-1 font-medium">Cadastre um franqueado ou administrador</p>
        </div>
      </div>
      <UserCreateForm franchises={franchises ?? []} />
    </div>
  )
}
