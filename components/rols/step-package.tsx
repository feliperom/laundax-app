'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatCents } from '@/lib/utils'

interface Package { id: string; name: string; price_cents: number }
interface StepPackageProps { packages: Package[]; onSelect: (p: Package) => void; onBack: () => void }

export function StepPackage({ packages, onSelect, onBack }: StepPackageProps) {
  const [selected, setSelected] = useState<Package | null>(null)

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">Selecionar Pacote</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {packages.map((pkg) => (
          <button key={pkg.id} type="button" onClick={() => setSelected(pkg)}
            className={`text-left px-4 py-4 rounded-xl border transition-all ${
              selected?.id === pkg.id
                ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10'
                : 'border-slate-700 bg-slate-800 hover:border-slate-600'
            }`}>
            <p className="text-white font-semibold">{pkg.name}</p>
            <p className="text-blue-400 font-bold mt-1">{formatCents(pkg.price_cents)}</p>
          </button>
        ))}
        {packages.length === 0 && (
          <p className="col-span-2 text-center text-slate-500 py-4">Nenhum pacote ativo cadastrado.</p>
        )}
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}
          className="border-slate-700 text-slate-300 hover:bg-slate-800">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <Button onClick={() => selected && onSelect(selected)} disabled={!selected}
          className="flex-1 bg-blue-600 hover:bg-blue-500 text-white">
          Continuar <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  )
}
