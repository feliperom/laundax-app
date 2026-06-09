'use client'

import { useState, useTransition } from 'react'
import { StepCustomer } from './step-customer'
import { StepPackage } from './step-package'
import { StepItems } from './step-items'
import { StepCheckout } from './step-checkout'
import { createRol } from '@/app/dashboard/rols/new/actions'
import { Progress } from '@/components/ui/progress'
import type { RolItemInput } from '@/lib/validations/rol'

const STEPS = ['Cliente', 'Pacote', 'Peças', 'Checkout']

interface Customer { id: string; name: string; addresses: any[] }
interface Package { id: string; name: string; price_cents: number }
interface WizardState {
  customer: Customer | null; addressId: string | undefined
  package: Package | null; items: RolItemInput[]; notes: string
}

interface RolWizardProps {
  customers: Customer[]; packages: Package[]; preselectedCustomerId?: string
}

export function RolWizard({ customers, packages, preselectedCustomerId }: RolWizardProps) {
  const preselected = customers.find((c) => c.id === preselectedCustomerId) ?? null
  const [step, setStep] = useState(preselected ? 1 : 0)
  const [state, setState] = useState<WizardState>({
    customer: preselected, addressId: undefined, package: null, items: [], notes: '',
  })
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-3">
        <div className="flex justify-between">
          {STEPS.map((label, i) => (
            <span key={label} className={`text-xs font-medium ${i <= step ? 'text-blue-400' : 'text-slate-600'}`}>
              {label}
            </span>
          ))}
        </div>
        <Progress value={progress} className="h-1.5 bg-slate-800" />
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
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
        <StepItems items={state.items}
          onConfirm={(items, notes) => { setState((p) => ({ ...p, items, notes })); setStep(3) }}
          onBack={() => setStep(1)} />
      )}
      {step === 3 && (
        <StepCheckout state={state}
          onConfirm={() => {
            if (!state.customer || !state.package || state.items.length === 0) return
            setError('')
            startTransition(async () => {
              const result = await createRol({
                customer_id: state.customer!.id,
                address_id: state.addressId,
                package_id: state.package!.id,
                notes: state.notes || undefined,
                items: state.items,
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
