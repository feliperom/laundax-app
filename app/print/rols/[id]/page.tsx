import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { formatDate, formatCents } from '@/lib/utils'
import { getProfile } from '@/lib/supabase/cached-user'
import { PrintButton } from '@/components/print/print-button'
import { paymentMethodLabel } from '@/lib/payments'
import type { Tables } from '@/types/database.types'

type PrintableRol = Tables<'rols'> & {
  customers: { name: string; phone: string | null } | null
  packages: { name: string; price_cents: number } | null
  rol_items: Tables<'rol_items'>[]
}

export default async function PrintRolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const authData = await getProfile()
  if (!authData) redirect('/login')

  const supabase = await createClient()
  const { data } = await supabase
    .from('rols')
    .select('*, customers(name, phone), packages(name, price_cents), rol_items(*)')
    .eq('id', id).single()

  const rol = data as unknown as PrintableRol | null
  if (!rol) notFound()

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white min-h-screen font-mono text-slate-900 print:p-0 print:max-w-none">
      {/* O CSS @media print ajusta automaticamente isso em globals.css ou aqui mesmo */}
      <div className="border-b-2 border-slate-900 pb-4 mb-6">
        <h1 className="text-3xl font-extrabold uppercase tracking-tight">Recibo de Serviço</h1>
        <p className="text-sm mt-1">Laundax App - ID: {rol.id.split('-')[0]}</p>
        <p className="text-sm font-semibold">Data: {formatDate(rol.created_at)}</p>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8 border-b-2 border-slate-900 pb-6">
        <div>
          <p className="text-sm uppercase font-bold text-slate-500 mb-1">Cliente</p>
          <p className="font-extrabold text-xl">{rol.customers?.name}</p>
          <p className="text-sm">{rol.customers?.phone || 'Sem telefone'}</p>
        </div>
        <div className="text-right">
          <p className="text-sm uppercase font-bold text-slate-500 mb-1">Pacote</p>
          <p className="font-extrabold text-xl">{rol.packages?.name}</p>
          <p className="text-lg font-bold">{formatCents(rol.price_cents)}</p>
        </div>
      </div>

      <div className="mb-8">
        <p className="text-sm uppercase font-bold text-slate-500 mb-4">Peças ({rol.rol_items.length})</p>
        <div className="space-y-4">
          {rol.rol_items.map((item, i) => (
            <div key={item.id} className="flex items-start justify-between border-b border-dashed border-slate-300 pb-2">
              <div>
                <p className="font-bold">{item.description}</p>
                <p className="text-xs text-slate-600 mt-1">
                  {item.color && <span>Cor: {item.color} | </span>}
                  {item.defect && <span>Defeito: {item.defect} | </span>}
                  {item.observation && <span>Obs: {item.observation}</span>}
                </p>
              </div>
              <span className="font-bold bg-slate-100 px-2 rounded">{i + 1}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 border-t-2 border-slate-900 pt-6">
        <div className="flex justify-between items-center mb-2">
          <p className="font-bold">Status do Pagamento:</p>
          <p className="font-extrabold uppercase">
            {rol.payment_status === 'paid' ? 'PAGO' : 'PENDENTE'}
          </p>
        </div>
        {rol.payment_status === 'paid' && (
          <div className="flex justify-between items-center text-sm">
            <p>Forma de Pagamento:</p>
            <p className="uppercase">{paymentMethodLabel(rol.payment_method)}</p>
          </div>
        )}
      </div>

      {rol.notes && (
        <div className="mt-8 p-4 border-2 border-slate-900">
          <p className="font-bold uppercase text-sm mb-1">Observações Gerais</p>
          <p className="text-sm">{rol.notes}</p>
        </div>
      )}

      <div className="mt-12 text-center print:hidden">
        <PrintButton />
      </div>
    </div>
  )
}
