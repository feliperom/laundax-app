import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { UserCreateForm } from '@/components/users/user-create-form'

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
      <div>
        <h1 className="text-2xl font-bold text-white">Novo Usuário</h1>
        <p className="text-slate-400 mt-1">Cadastre um franqueado ou administrador</p>
      </div>
      <UserCreateForm franchises={franchises ?? []} />
    </div>
  )
}
