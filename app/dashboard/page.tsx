import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { ClipboardList, Users, Package } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Dashboard',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single()

  const firstName = profile?.full_name?.split(' ')[0] ?? 'usuário'
  const isAdmin = profile?.role === 'admin_master'

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-white">Olá, {firstName}! 👋</h1>
        <p className="text-slate-400 mt-1">
          {isAdmin
            ? 'Painel de administração master Laundax.'
            : 'Gerencie seus clientes e lançamentos de rol.'}
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {!isAdmin && (
          <>
            <a
              href="/dashboard/rols/new"
              className="group flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 hover:bg-white/5 hover:border-indigo-500/30 transition-all"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/15">
                <ClipboardList size={20} className="text-indigo-400" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">Lançar Rol</p>
                <p className="text-xs text-slate-500 mt-0.5">Novo lote de roupas</p>
              </div>
            </a>
            <a
              href="/dashboard/customers/new"
              className="group flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 hover:bg-white/5 hover:border-indigo-500/30 transition-all"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15">
                <Users size={20} className="text-emerald-400" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">Novo Cliente</p>
                <p className="text-xs text-slate-500 mt-0.5">Cadastrar cliente</p>
              </div>
            </a>
          </>
        )}
        {isAdmin && (
          <>
            <a
              href="/dashboard/packages"
              className="group flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 hover:bg-white/5 hover:border-indigo-500/30 transition-all"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/15">
                <Package size={20} className="text-violet-400" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">Gerenciar Pacotes</p>
                <p className="text-xs text-slate-500 mt-0.5">Planos e serviços</p>
              </div>
            </a>
            <a
              href="/dashboard/users"
              className="group flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 hover:bg-white/5 hover:border-indigo-500/30 transition-all"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15">
                <Users size={20} className="text-amber-400" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">Gerenciar Usuários</p>
                <p className="text-xs text-slate-500 mt-0.5">Franqueados e admin</p>
              </div>
            </a>
          </>
        )}
      </div>
    </div>
  )
}
