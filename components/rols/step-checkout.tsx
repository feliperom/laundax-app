'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ChevronLeft, Loader2, CheckCircle2 } from 'lucide-react'
import { formatCents } from '@/lib/utils'

interface CheckoutState {
  customer: { id: string; name: string } | null
  package: { id: string; name: string; price_cents: number } | null
  items: { description: string; color?: string; defect?: string; observation?: string }[]
  notes: string
}

interface StepCheckoutProps {
  state: CheckoutState; onConfirm: () => void; onBack: () => void; isPending: boolean
}

export function StepCheckout({ state, onConfirm, onBack, isPending }: StepCheckoutProps) {
  const { customer, package: pkg, items, notes } = state

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-white">Revisar e Confirmar</h2>
      <div className="bg-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-sm">Cliente</span>
          <span className="text-white font-medium">{customer?.name}</span>
        </div>
        <Separator className="bg-slate-700" />
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-sm">Pacote</span>
          <div className="text-right">
            <p className="text-white font-medium">{pkg?.name}</p>
            <p className="text-blue-400 text-sm">{formatCents(pkg?.price_cents ?? 0)}</p>
          </div>
        </div>
        <Separator className="bg-slate-700" />
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Peças</span>
            <Badge variant="outline" className="border-slate-600 text-slate-300">
              {items.length} peça{items.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          <div className="space-y-1.5">
            {items.map((item, i) => (
              <div key={i} className="flex items-start justify-between text-sm">
                <span className="text-white">{item.description}</span>
                <div className="text-right text-xs text-slate-500 ml-4">
                  {item.color && <span className="block">Cor: {item.color}</span>}
                  {item.defect && <span className="block text-amber-400">Defeito: {item.defect}</span>}
                  {item.observation && <span className="block">Obs: {item.observation}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
        {notes && (
          <>
            <Separator className="bg-slate-700" />
            <div>
              <span className="text-slate-400 text-sm">Obs. Gerais</span>
              <p className="text-white text-sm mt-1">{notes}</p>
            </div>
          </>
        )}
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} disabled={isPending}
          className="border-slate-700 text-slate-300 hover:bg-slate-800">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <Button onClick={onConfirm} disabled={isPending}
          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold">
          {isPending
            ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registrando...</>
            : <><CheckCircle2 className="mr-2 h-4 w-4" /> Confirmar Rol</>}
        </Button>
      </div>
    </div>
  )
}
