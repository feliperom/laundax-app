'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { MagnifyingGlassIcon, ChevronRightIcon, MapPinIcon } from '@heroicons/react/24/solid'
import type { WizardCustomer } from './wizard-types'

interface StepCustomerProps {
  customers: WizardCustomer[]
  onSelect: (customer: WizardCustomer, addressId?: string) => void
}

export function StepCustomer({ customers, onSelect }: StepCustomerProps) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<WizardCustomer | null>(null)
  const [addressId, setAddressId] = useState<string | undefined>()

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="space-y-5 bg-card p-6 rounded-lg border border-border shadow-sm">
      <h2 className="text-xl font-bold text-foreground">Selecionar Cliente</h2>
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar cliente por nome..."
          className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 pl-10 rounded-lg transition-all" />
      </div>
      <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
        {filtered.map((c) => (
          <button key={c.id} type="button"
            onClick={() => { setSelected(c); setAddressId(c.addresses?.[0]?.id) }}
            className={`w-full text-left px-4 py-3.5 rounded-lg border-2 transition-all duration-200 ${
              selected?.id === c.id
                ? 'border-primary bg-primary/5 text-primary shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:border-primary/40 hover:bg-slate-50'
            }`}>
            <span className={`font-bold text-base ${selected?.id === c.id ? 'text-primary' : 'text-foreground'}`}>{c.name}</span>
            {c.addresses?.length > 0 && (
              <span className={`text-sm ml-2 ${selected?.id === c.id ? 'text-primary/80' : 'text-slate-500'}`}>
                <MapPinIcon className="inline h-4 w-4 mr-0.5" /> {c.addresses[0].city}
              </span>
            )}
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="py-8 text-center">
            <p className="font-medium text-slate-500">Nenhum cliente encontrado.</p>
            <a
              href="/dashboard/customers/new"
              className="mt-2 inline-block text-sm font-semibold text-primary hover:text-primary/80"
            >
              Cadastrar novo cliente →
            </a>
          </div>
        )}
      </div>
      {selected && selected.addresses.length > 1 && (
        <div className="space-y-3 pt-2">
          <p className="text-sm font-semibold text-slate-700">Endereço de coleta:</p>
          {selected.addresses.map((addr) => (
            <button key={addr.id} type="button" onClick={() => setAddressId(addr.id)}
              className={`w-full text-left px-4 py-3 rounded-lg border-2 text-sm transition-all duration-200 ${
                addressId === addr.id
                  ? 'border-primary bg-primary/5 text-primary shadow-sm font-semibold'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-primary/40 hover:bg-slate-50'
              }`}>
              <span className="font-bold">{addr.label}</span> — {addr.street}, {addr.number}, {addr.city}
            </button>
          ))}
        </div>
      )}
      <Button onClick={() => selected && onSelect(selected, addressId)} disabled={!selected}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 mt-4">
        Continuar <ChevronRightIcon className="h-5 w-5 ml-1.5" />
      </Button>
    </div>
  )
}
