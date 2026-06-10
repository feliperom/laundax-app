import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PlusIcon } from '@heroicons/react/24/solid'
import { PaginationNav, parsePage } from '@/components/ui/pagination-nav'

export const metadata = { title: 'Usuários' }

const USERS_PAGE_SIZE = 20

interface ProfileListItem {
  id: string
  full_name: string
  role: 'admin_master' | 'franchisee'
  franchises: { name: string } | null
}

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') redirect('/dashboard')

  const { page: pageParam } = await searchParams
  const page = parsePage(pageParam)
  const from = (page - 1) * USERS_PAGE_SIZE

  const { data, count } = await supabase
    .from('profiles')
    .select('id, full_name, role, franchises(name)', { count: 'exact' })
    .order('full_name')
    .range(from, from + USERS_PAGE_SIZE - 1)

  const profiles = (data ?? []) as unknown as ProfileListItem[]
  const total = count ?? 0
  const pageCount = Math.ceil(total / USERS_PAGE_SIZE)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Usuários</h1>
          <p className="text-slate-500 mt-1 font-medium">{total} usuário(s)</p>
        </div>
        <Link href="/dashboard/users/new">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg shadow-sm px-4 py-2.5 h-auto transition-all">
            <PlusIcon className="h-5 w-5 mr-2" /> Novo Usuário
          </Button>
        </Link>
      </div>
      <div className="rounded-xl border border-border bg-card overflow-x-auto shadow-sm">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="border-b border-border bg-slate-50/50">
            <tr>
              {['Nome', 'Papel', 'Franquia'].map((h) => (
                <th key={h} className="text-left px-6 py-4 font-bold text-slate-700 tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {profiles.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 text-foreground font-semibold text-base">{p.full_name}</td>
                <td className="px-6 py-4">
                  <Badge variant="outline"
                    className={p.role === 'admin_master'
                      ? 'border-purple-200 bg-purple-100 text-purple-700 px-2.5 py-0.5 text-xs font-semibold'
                      : 'border-slate-200 bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-semibold'}>
                    {p.role === 'admin_master' ? 'Admin Master' : 'Franqueado'}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-slate-500 font-medium">
                  {p.franchises?.name ?? (p.role === 'admin_master' ? 'Todas' : '—')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PaginationNav page={page} pageCount={pageCount} basePath="/dashboard/users" />
    </div>
  )
}
