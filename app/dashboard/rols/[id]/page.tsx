import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatDate, formatCents } from '@/lib/utils'
import { paymentMethodLabel } from '@/lib/payments'
import { rolStatusPresentation } from '@/lib/rol-status'
import { ArchiveBoxIcon, UserIcon, ClipboardDocumentListIcon, CurrencyDollarIcon } from '@heroicons/react/24/solid'
import Link from 'next/link'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'
import { RolActions } from './rol-actions'
import type { Tables } from '@/types/database.types'

type RolDetail = Tables<'rols'> & {
  customers: { name: string; phone: string | null } | null
  packages: { name: string; price_cents: number } | null
  rol_items: Tables<'rol_items'>[]
}

export default async function RolDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data } = await supabase
    .from('rols')
    .select('*, customers(name, phone), packages(name, price_cents), rol_items(*)')
    .eq('id', id).single()

  const rol = data as unknown as RolDetail | null
  if (!rol) notFound()

  const s = rolStatusPresentation(rol.status)

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between mb-2">
        <Link
          href="/dashboard/rols"
          className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-lg hover:bg-slate-100"
          aria-label="Voltar para Rols"
        >
          <ArrowLeftIcon className="w-6 h-6" />
        </Link>
        <RolActions rolId={rol.id} status={rol.status} />
      </div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Detalhe do Rol</h1>
          <p className="text-slate-500 mt-1 text-sm font-mono">{rol.id}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Badge variant="outline" className={`${s.badgeClasses} px-3 py-1 text-sm font-bold shadow-sm`}>{s.label}</Badge>
          {rol.payment_status === 'paid' && (
            <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-bold flex items-center gap-1">
              <CurrencyDollarIcon className="w-4 h-4" /> Pago ({paymentMethodLabel(rol.payment_method)})
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card border-border shadow-sm rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-500 font-bold flex items-center gap-2">
              <UserIcon className="h-4 w-4" /> Cliente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground font-bold text-lg">{rol.customers?.name}</p>
            {rol.customers?.phone && (
              <p className="text-slate-500 font-medium mt-1">{rol.customers.phone}</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm rounded-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-500 font-bold flex items-center gap-2">
              <ArchiveBoxIcon className="h-4 w-4" /> Pacote
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground font-bold text-lg">{rol.packages?.name}</p>
            <p className="text-primary font-semibold mt-1">{formatCents(rol.price_cents)}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border shadow-sm rounded-lg">
        <CardHeader>
          <CardTitle className="text-foreground font-bold text-lg flex items-center gap-2">
            <ClipboardDocumentListIcon className="h-5 w-5 text-primary" />
            Peças ({rol.rol_items.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {rol.rol_items.map((item, i) => (
              <div key={item.id}>
                {i > 0 && <Separator className="bg-slate-100 mb-4" />}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-foreground font-bold text-base">{item.description}</p>
                    <div className="flex flex-wrap gap-x-4 mt-2 text-sm">
                      {item.color && <span className="text-slate-500 font-medium">Cor: <span className="text-slate-700 font-bold">{item.color}</span></span>}
                      {item.defect && <span className="text-amber-600 font-bold">Defeito: {item.defect}</span>}
                      {item.observation && <span className="text-slate-500 font-medium">Obs: <span className="text-slate-700 font-bold">{item.observation}</span></span>}
                    </div>
                  </div>
                  <span className="text-slate-400 font-bold text-sm bg-slate-100 px-2 py-1 rounded-lg ml-4">{i + 1}</span>
                </div>
              </div>
            ))}
          </div>
          {rol.notes && (
            <>
              <Separator className="bg-slate-100 my-5" />
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-xs text-amber-700 font-bold uppercase tracking-wider mb-1">Obs. Gerais</p>
                <p className="text-amber-900 font-medium">{rol.notes}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <p className="text-slate-500 font-medium text-sm text-center">Criado em {formatDate(rol.created_at)}</p>
    </div>
  )
}
