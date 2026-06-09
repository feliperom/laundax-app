import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus } from 'lucide-react'

export const metadata = { title: 'Usuários — Laundax' }

export default async function UsersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin_master') redirect('/')

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, role, franchises(name)')
    .order('full_name')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Usuários</h1>
          <p className="text-slate-400 mt-1">{profiles?.length ?? 0} usuário(s)</p>
        </div>
        <Link href="/dashboard/users/new">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white">
            <Plus className="h-4 w-4 mr-2" /> Novo Usuário
          </Button>
        </Link>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-800">
            <tr>
              {['Nome', 'Papel', 'Franquia'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {(profiles ?? []).map((p: any) => (
              <tr key={p.id} className="hover:bg-slate-800/50 transition-colors">
                <td className="px-4 py-3 text-white font-medium">{p.full_name}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline"
                    className={p.role === 'admin_master'
                      ? 'border-purple-500/30 bg-purple-500/10 text-purple-400'
                      : 'border-slate-600 text-slate-400'}>
                    {p.role === 'admin_master' ? 'Admin Master' : 'Franqueado'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-slate-400 text-sm">
                  {(p as any).franchises?.name ?? (p.role === 'admin_master' ? 'Todas' : '—')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
