import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export const metadata = { title: 'Rols — Laundax' }

const statusMap: Record<string, { label: string; cls: string }> = {
  open: { label: 'Aberto', cls: 'border-blue-500/30 bg-blue-500/10 text-blue-400' },
  checked_out: { label: 'Checkout', cls: 'border-amber-500/30 bg-amber-500/10 text-amber-400' },
  delivered: { label: 'Entregue', cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' },
}

export default async function RolsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: rols } = await supabase
    .from('rols')
    .select('id, status, created_at, customers(name), packages(name)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Rols</h1>
          <p className="text-slate-400 mt-1">{rols?.length ?? 0} rol(s)</p>
        </div>
        <Link href="/dashboard/rols/new">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white">
            <Plus className="h-4 w-4 mr-2" /> Novo Rol
          </Button>
        </Link>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-800">
            <tr>
              {['Cliente', 'Pacote', 'Data', 'Status', ''].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {(rols ?? []).map((rol: any) => {
              const s = statusMap[rol.status] ?? statusMap.open
              return (
                <tr key={rol.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{rol.customers?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-400">{rol.packages?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-400 text-sm">{formatDate(rol.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={s.cls}>{s.label}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/rols/${rol.id}`}
                      className="text-blue-400 hover:text-blue-300 text-sm font-medium">Ver</Link>
                  </td>
                </tr>
              )
            })}
            {(!rols || rols.length === 0) && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Nenhum rol lançado ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
