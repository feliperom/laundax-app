import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChevronRight, Plus } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { rolStatusPresentation } from '@/lib/rol-status'
import { PaginationNav, parsePage } from '@/components/ui/pagination-nav'

export const metadata = { title: 'Rols' }

const ROLS_PAGE_SIZE = 20

interface RolListItem {
  id: string
  status: string
  created_at: string
  customers: { name: string } | null
  packages: { name: string } | null
}

export default async function RolsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { page: pageParam } = await searchParams
  const page = parsePage(pageParam)
  const from = (page - 1) * ROLS_PAGE_SIZE

  const { data, count } = await supabase
    .from('rols')
    .select('id, status, created_at, customers(name), packages(name)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, from + ROLS_PAGE_SIZE - 1)

  const rols = (data ?? []) as unknown as RolListItem[]
  const total = count ?? 0
  const pageCount = Math.ceil(total / ROLS_PAGE_SIZE)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Rols</h1>
          <p className="text-slate-500 mt-1 font-medium">{total} rol(s)</p>
        </div>
        <Link href="/dashboard/rols/new">
          <Button size="lg" className="font-semibold shadow-sm">
            <Plus aria-hidden className="size-5" /> Novo Rol
          </Button>
        </Link>
      </div>

      {rols.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center shadow-sm">
          <p className="font-medium text-slate-500">Nenhum rol lançado ainda.</p>
          <Link
            href="/dashboard/rols/new"
            className="mt-3 inline-block font-semibold text-primary hover:text-primary/80"
          >
            Lançar o primeiro rol →
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <ul className="space-y-3 md:hidden">
            {rols.map((rol) => {
              const s = rolStatusPresentation(rol.status)
              return (
                <li key={rol.id}>
                  <Link
                    href={`/dashboard/rols/${rol.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors active:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-foreground">{rol.customers?.name ?? '—'}</p>
                      <p className="mt-0.5 truncate text-sm text-slate-500">
                        {rol.packages?.name ?? '—'} · {formatDate(rol.created_at)}
                      </p>
                      <Badge variant="outline" className={`${s.badgeClasses} mt-2 px-2.5 py-0.5 text-xs font-semibold`}>
                        {s.label}
                      </Badge>
                    </div>
                    <ChevronRight aria-hidden className="size-5 shrink-0 text-slate-400" />
                  </Link>
                </li>
              )
            })}
          </ul>

          {/* Desktop: tabela */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-slate-50/50">
                <tr>
                  {['Cliente', 'Pacote', 'Data', 'Status', ''].map((heading, index) => (
                    <th key={index} className="px-6 py-4 text-left font-bold tracking-wide text-slate-700">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rols.map((rol) => {
                  const s = rolStatusPresentation(rol.status)
                  return (
                    <tr key={rol.id} className="transition-colors hover:bg-slate-50/50">
                      <td className="px-6 py-4 text-base font-semibold text-foreground">{rol.customers?.name ?? '—'}</td>
                      <td className="px-6 py-4 font-medium text-slate-500">{rol.packages?.name ?? '—'}</td>
                      <td className="px-6 py-4 font-medium text-slate-500">{formatDate(rol.created_at)}</td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className={`${s.badgeClasses} px-2.5 py-0.5 text-xs font-semibold`}>{s.label}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/dashboard/rols/${rol.id}`}
                          className="font-semibold text-primary transition-colors hover:text-primary/80"
                        >
                          Ver detalhes
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <PaginationNav page={page} pageCount={pageCount} basePath="/dashboard/rols" />
        </>
      )}
    </div>
  )
}
