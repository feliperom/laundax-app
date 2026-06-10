import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { ClipboardDocumentListIcon, UsersIcon, ArchiveBoxIcon, CheckBadgeIcon, CurrencyDollarIcon, PresentationChartLineIcon } from '@heroicons/react/24/solid'
import { getProfile } from '@/lib/supabase/cached-user'
import { createClient } from '@/lib/supabase/server'
import { formatCents } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Dashboard',
}

export default async function DashboardPage() {
  const data = await getProfile()
  if (!data) redirect('/login')

  const { profile } = data
  const firstName = profile?.full_name?.split(' ')[0] ?? 'usuário'
  const isAdmin = profile?.role === 'admin_master'
  const missingFranchise = !isAdmin && !profile?.franchise_id

  const supabase = await createClient()

  // Buscando métricas de forma simplificada
  // A RLS automaticamente filtra para a franquia logada se não for admin master
  const [
    { count: openCount },
    { count: deliveredCount },
    { data: rolsData }
  ] = await Promise.all([
    supabase.from('rols').select('id', { count: 'exact', head: true }).in('status', ['open', 'checked_out']),
    supabase.from('rols').select('id', { count: 'exact', head: true }).eq('status', 'delivered'),
    supabase.from('rols').select('price_cents').eq('payment_status', 'paid')
  ])

  // Receita usa o preço congelado no rol — reajustes de pacote não alteram o histórico
  const totalRevenueCents = (rolsData ?? []).reduce((acc, rol) => acc + (rol.price_cents ?? 0), 0)

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Olá, {firstName}! 👋</h1>
        <p className="text-slate-500 mt-2 text-lg">
          {isAdmin
            ? 'Painel de administração master Laundax. Visão de toda a rede.'
            : 'Gerencie seus clientes e lançamentos de rol.'}
        </p>
      </div>

      {missingFranchise && (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="font-bold text-amber-800">Sua conta ainda não está vinculada a uma franquia.</p>
          <p className="mt-1 text-sm text-amber-700">
            Você não verá clientes nem rols até que o administrador faça o vínculo. Fale com o Admin Master.
          </p>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-card border border-border shadow-sm p-6 rounded-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-lg bg-slate-100 text-slate-900">
              <PresentationChartLineIcon className="w-6 h-6" />
            </div>
            <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">Rols em Aberto</p>
          </div>
          <p className="text-4xl font-extrabold text-foreground">{openCount || 0}</p>
        </div>

        <div className="bg-card border border-border shadow-sm p-6 rounded-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-lg bg-slate-100 text-slate-900">
              <CheckBadgeIcon className="w-6 h-6" />
            </div>
            <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">Rols Entregues</p>
          </div>
          <p className="text-4xl font-extrabold text-foreground">{deliveredCount || 0}</p>
        </div>

        <div className="bg-card border border-border shadow-sm p-6 rounded-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-lg bg-slate-100 text-slate-900">
              <CurrencyDollarIcon className="w-6 h-6" />
            </div>
            <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">Receita (Pagos)</p>
          </div>
          <p className="text-4xl font-extrabold text-primary">{formatCents(totalRevenueCents)}</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {!isAdmin && (
          <>
            <Link
              href="/dashboard/rols/new"
              className="group flex items-center gap-4 rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-slate-300 transition-all"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-900 group-hover:bg-slate-200 transition-colors">
                <ClipboardDocumentListIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-foreground text-base">Lançar Rol</p>
                <p className="text-sm text-slate-500 mt-0.5">Novo lote de roupas</p>
              </div>
            </Link>
            <Link
              href="/dashboard/customers/new"
              className="group flex items-center gap-4 rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-slate-300 transition-all"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-900 group-hover:bg-slate-200 transition-colors">
                <UsersIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-foreground text-base">Novo Cliente</p>
                <p className="text-sm text-slate-500 mt-0.5">Cadastrar cliente</p>
              </div>
            </Link>
          </>
        )}
        {isAdmin && (
          <>
            <Link
              href="/dashboard/packages"
              className="group flex items-center gap-4 rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-slate-300 transition-all"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-900 group-hover:bg-slate-200 transition-colors">
                <ArchiveBoxIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-foreground text-base">Gerenciar Pacotes</p>
                <p className="text-sm text-slate-500 mt-0.5">Planos e serviços</p>
              </div>
            </Link>
            <Link
              href="/dashboard/users"
              className="group flex items-center gap-4 rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-slate-300 transition-all"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-900 group-hover:bg-slate-200 transition-colors">
                <UsersIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-foreground text-base">Gerenciar Usuários</p>
                <p className="text-sm text-slate-500 mt-0.5">Franqueados e admin</p>
              </div>
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
