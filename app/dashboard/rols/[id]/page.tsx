import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatDate, formatCents } from '@/lib/utils'
import { Package, User, ClipboardList } from 'lucide-react'

export default async function RolDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: rol } = await supabase
    .from('rols')
    .select('*, customers(name, phone), packages(name, price_cents), rol_items(*)')
    .eq('id', id).single()

  if (!rol) notFound()

  const s = { open: { label: 'Aberto', cls: 'border-blue-500/30 bg-blue-500/10 text-blue-400' }, checked_out: { label: 'Checkout', cls: 'border-amber-500/30 bg-amber-500/10 text-amber-400' }, delivered: { label: 'Entregue', cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' } }[rol.status as string] ?? { label: rol.status, cls: 'border-slate-700 text-slate-400' }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Detalhe do Rol</h1>
          <p className="text-slate-500 mt-1 text-xs font-mono">{rol.id}</p>
        </div>
        <Badge variant="outline" className={`${s.cls} text-sm px-3 py-1`}>{s.label}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
              <User className="h-4 w-4" /> Cliente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-white font-semibold">{(rol as any).customers?.name}</p>
            {(rol as any).customers?.phone && (
              <p className="text-slate-400 text-sm mt-1">{(rol as any).customers.phone}</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-400 flex items-center gap-2">
              <Package className="h-4 w-4" /> Pacote
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-white font-semibold">{(rol as any).packages?.name}</p>
            <p className="text-blue-400 text-sm mt-1">{formatCents((rol as any).packages?.price_cents ?? 0)}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-base flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-slate-400" />
            Peças ({(rol as any).rol_items?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {((rol as any).rol_items ?? []).map((item: any, i: number) => (
              <div key={item.id}>
                {i > 0 && <Separator className="bg-slate-800 mb-3" />}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-white font-medium">{item.description}</p>
                    <div className="flex flex-wrap gap-x-4 mt-1 text-xs">
                      {item.color && <span className="text-slate-400">Cor: <span className="text-slate-300">{item.color}</span></span>}
                      {item.defect && <span className="text-amber-400">Defeito: {item.defect}</span>}
                      {item.observation && <span className="text-slate-400">Obs: <span className="text-slate-300">{item.observation}</span></span>}
                    </div>
                  </div>
                  <span className="text-slate-600 text-xs ml-4">{i + 1}</span>
                </div>
              </div>
            ))}
          </div>
          {rol.notes && (
            <>
              <Separator className="bg-slate-800 my-4" />
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Obs. Gerais</p>
                <p className="text-slate-300 text-sm">{rol.notes}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <p className="text-slate-600 text-xs">Criado em {formatDate(rol.created_at)}</p>
    </div>
  )
}
