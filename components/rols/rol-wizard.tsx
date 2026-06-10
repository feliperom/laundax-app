'use client'

import { useState, useTransition } from 'react'
import { StepCustomer } from './step-customer'
import { StepPackage } from './step-package'
import { StepItems } from './step-items'
import { StepCheckout } from './step-checkout'
import { createRol } from '@/app/dashboard/rols/new/actions'
import { Progress } from '@/components/ui/progress'
import type { RolItemInput } from '@/lib/validations/rol'
import type { WizardCustomer, WizardFranchise, WizardPackage } from './wizard-types'

const STEPS = ['Cliente', 'Pacote', 'Peças', 'Checkout']

interface WizardState {
  customer: WizardCustomer | null; addressId: string | undefined
  package: WizardPackage | null; items: RolItemInput[]; notes: string
  franchiseId: string | undefined
}

interface RolWizardProps {
  customers: WizardCustomer[]; packages: WizardPackage[]; preselectedCustomerId?: string
  franchises?: WizardFranchise[]; isAdmin?: boolean;
}

export function RolWizard({ customers, packages, preselectedCustomerId, franchises = [], isAdmin = false }: RolWizardProps) {
  const preselected = customers.find((c) => c.id === preselectedCustomerId) ?? null
  const [step, setStep] = useState(preselected ? 1 : 0)
  const [state, setState] = useState<WizardState>({
    customer: preselected, addressId: undefined, package: null, items: [], notes: '', franchiseId: undefined
  })
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-3 bg-card border border-border rounded-lg p-6 shadow-sm">
        <div className="flex justify-between">
          {STEPS.map((label, i) => (
            <span key={label} className={`text-xs font-bold uppercase tracking-wider ${i <= step ? 'text-primary' : 'text-slate-400'}`}>
              {label}
            </span>
          ))}
        </div>
        <Progress value={progress} className="h-2 bg-slate-100" />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm font-medium px-4 py-3 rounded-lg shadow-sm">
          {error}
        </div>
      )}

      {step === 0 && (
        <StepCustomer customers={customers}
          onSelect={(customer, addressId) => {
            setState((p) => ({ ...p, customer, addressId })); setStep(1)
          }} />
      )}
      {step === 1 && (
        <StepPackage packages={packages}
          onSelect={(pkg) => { setState((p) => ({ ...p, package: pkg })); setStep(2) }}
          onBack={() => setStep(0)} />
      )}
      {step === 2 && (
        <StepItems items={state.items} notes={state.notes}
          onConfirm={(items, notes) => { setState((p) => ({ ...p, items, notes })); setStep(3) }}
          onBack={() => setStep(1)} />
      )}
      {step === 3 && (
        <StepCheckout state={state}
          isAdmin={isAdmin}
          franchises={franchises}
          onFranchiseChange={(franchiseId) => setState(p => ({ ...p, franchiseId }))}
          onConfirm={() => {
            if (!state.customer || !state.package || state.items.length === 0) return
            if (isAdmin && !state.franchiseId) {
              setError('Selecione a franquia para o Rol.')
              return
            }
            setError('')
            startTransition(async () => {
              const result = await createRol({
                customer_id: state.customer!.id,
                address_id: state.addressId,
                package_id: state.package!.id,
                notes: state.notes || undefined,
                items: state.items,
                franchise_id: state.franchiseId,
              })
              if (result?.error) setError(result.error)
            })
          }}
          onBack={() => setStep(2)}
          isPending={isPending} />
      )}
    </div>
  )
}
