'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid'
import { formatCents } from '@/lib/utils'

interface Package { id: string; name: string; price_cents: number }
interface StepPackageProps { packages: Package[]; onSelect: (p: Package) => void; onBack: () => void }

export function StepPackage({ packages, onSelect, onBack }: StepPackageProps) {
  const [selected, setSelected] = useState<Package | null>(null)

  return (
    <div className="space-y-5 bg-card p-6 rounded-lg border border-border shadow-sm">
      <h2 className="text-xl font-bold text-foreground">Selecionar Pacote</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {packages.map((pkg) => (
          <button key={pkg.id} type="button" onClick={() => setSelected(pkg)}
            className={`text-left px-5 py-4 rounded-lg border-2 transition-all duration-200 ${
              selected?.id === pkg.id
                ? 'border-primary bg-primary/5 shadow-sm'
                : 'border-slate-200 bg-white hover:border-primary/40 hover:bg-slate-50'
            }`}>
            <p className={`font-bold text-lg ${selected?.id === pkg.id ? 'text-primary' : 'text-foreground'}`}>{pkg.name}</p>
            <p className={`font-semibold mt-1 ${selected?.id === pkg.id ? 'text-primary/80' : 'text-slate-500'}`}>{formatCents(pkg.price_cents)}</p>
          </button>
        ))}
        {packages.length === 0 && (
          <p className="col-span-2 text-center text-slate-500 py-8 font-medium">Nenhum pacote ativo cadastrado.</p>
        )}
      </div>
      <div className="flex gap-3 pt-2">
        <Button variant="outline" onClick={onBack}
          className="border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold rounded-lg px-5 transition-all">
          <ChevronLeftIcon className="h-5 w-5 mr-1" /> Voltar
        </Button>
        <Button onClick={() => selected && onSelect(selected)} disabled={!selected}
          className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50">
          Continuar <ChevronRightIcon className="h-5 w-5 ml-1.5" />
        </Button>
      </div>
    </div>
  )
}
