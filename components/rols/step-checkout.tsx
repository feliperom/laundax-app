'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ChevronLeftIcon, ArrowPathIcon, CheckCircleIcon } from '@heroicons/react/24/solid'
import { formatCents } from '@/lib/utils'
import type { WizardCustomer, WizardFranchise, WizardPackage } from './wizard-types'

interface CheckoutState {
  customer: WizardCustomer | null
  package: WizardPackage | null
  items: { description: string; color?: string; defect?: string; observation?: string }[]
  notes: string
  franchiseId: string | undefined
}

interface StepCheckoutProps {
  state: CheckoutState;
  isAdmin?: boolean;
  franchises?: WizardFranchise[];
  onFranchiseChange?: (id: string) => void;
  onConfirm: () => void;
  onBack: () => void;
  isPending: boolean
}

export function StepCheckout({ state, isAdmin, franchises, onFranchiseChange, onConfirm, onBack, isPending }: StepCheckoutProps) {
  const { customer, package: pkg, items, notes, franchiseId } = state

  return (
    <div className="space-y-6 bg-card p-6 rounded-lg border border-border shadow-sm">
      <h2 className="text-xl font-bold text-foreground">Revisar e Confirmar</h2>
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex items-center justify-between">
          <span className="text-slate-500 font-semibold text-sm">Cliente</span>
          <span className="text-foreground font-bold text-lg">{customer?.name}</span>
        </div>
        <Separator className="bg-slate-200" />
        <div className="flex items-center justify-between">
          <span className="text-slate-500 font-semibold text-sm">Pacote</span>
          <div className="text-right">
            <p className="text-foreground font-bold text-lg">{pkg?.name}</p>
            <p className="text-primary font-semibold text-sm">{formatCents(pkg?.price_cents ?? 0)}</p>
          </div>
        </div>

        {isAdmin && franchises && (
          <>
            <Separator className="bg-slate-200" />
            <div className="space-y-2">
              <label htmlFor="franchiseId" className="text-slate-500 font-semibold text-sm">Franquia Destino</label>
              <select
                id="franchiseId"
                value={franchiseId ?? ''}
                onChange={(e) => onFranchiseChange?.(e.target.value)}
                className="w-full bg-white border border-slate-300 text-foreground py-2 px-3 focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all rounded-lg"
              >
                <option value="">Selecione uma franquia...</option>
                {franchises.map((franchise) => (
                  <option key={franchise.id} value={franchise.id}>{franchise.name}</option>
                ))}
              </select>
            </div>
          </>
        )}
        <Separator className="bg-slate-200" />
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 font-semibold text-sm">Peças</span>
            <Badge variant="outline" className="border-slate-300 text-slate-700 font-bold">
              {items.length} peça{items.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          <div className="space-y-2">
            {items.map((item, i) => (
              <div key={i} className="flex items-start justify-between text-sm bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                <span className="text-foreground font-bold">{item.description}</span>
                <div className="text-right text-xs text-slate-500 ml-4 font-medium">
                  {item.color && <span className="block">Cor: <span className="text-slate-800 font-bold">{item.color}</span></span>}
                  {item.defect && <span className="block text-amber-600 font-bold">Defeito: {item.defect}</span>}
                  {item.observation && <span className="block">Obs: <span className="text-slate-800 font-bold">{item.observation}</span></span>}
                </div>
              </div>
            ))}
          </div>
        </div>
        {notes && (
          <>
            <Separator className="bg-slate-200" />
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
              <span className="text-amber-700 font-bold uppercase tracking-wider text-xs">Obs. Gerais</span>
              <p className="text-amber-900 font-medium text-sm mt-1">{notes}</p>
            </div>
          </>
        )}
      </div>
      <div className="flex gap-3 pt-2">
        <Button variant="outline" onClick={onBack} disabled={isPending}
          className="border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold rounded-lg px-5 transition-all">
          <ChevronLeftIcon className="h-5 w-5 mr-1" /> Voltar
        </Button>
        <Button onClick={onConfirm} disabled={isPending}
          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50">
          {isPending
            ? <><ArrowPathIcon className="mr-2 h-5 w-5 animate-spin" /> Registrando...</>
            : <><CheckCircleIcon className="mr-2 h-5 w-5" /> Confirmar Rol</>}
        </Button>
      </div>
    </div>
  )
}
