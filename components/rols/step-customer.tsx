'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, ChevronRight, MapPin } from 'lucide-react'

interface Customer { id: string; name: string; addresses: any[] }
interface StepCustomerProps { customers: Customer[]; onSelect: (c: Customer, addressId?: string) => void }

export function StepCustomer({ customers, onSelect }: StepCustomerProps) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Customer | null>(null)
  const [addressId, setAddressId] = useState<string | undefined>()

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">Selecionar Cliente</h2>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar cliente por nome..."
          className="bg-slate-800 border-slate-700 text-white pl-9" />
      </div>
      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {filtered.map((c) => (
          <button key={c.id} type="button"
            onClick={() => { setSelected(c); setAddressId(c.addresses?.[0]?.id) }}
            className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
              selected?.id === c.id
                ? 'border-blue-500 bg-blue-500/10 text-white'
                : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600'
            }`}>
            <span className="font-medium">{c.name}</span>
            {c.addresses?.length > 0 && (
              <span className="text-xs text-slate-500 ml-2">
                <MapPin className="inline h-3 w-3" /> {c.addresses[0].city}
              </span>
            )}
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-slate-500 py-4">Nenhum cliente encontrado.</p>
        )}
      </div>
      {selected && selected.addresses.length > 1 && (
        <div className="space-y-2">
          <p className="text-sm text-slate-400">Endereço de coleta:</p>
          {selected.addresses.map((addr: any) => (
            <button key={addr.id} type="button" onClick={() => setAddressId(addr.id)}
              className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-colors ${
                addressId === addr.id
                  ? 'border-blue-500 bg-blue-500/10 text-white'
                  : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600'
              }`}>
              <span className="font-medium">{addr.label}</span> — {addr.street}, {addr.number}, {addr.city}
            </button>
          ))}
        </div>
      )}
      <Button onClick={() => selected && onSelect(selected, addressId)} disabled={!selected}
        className="bg-blue-600 hover:bg-blue-500 text-white w-full">
        Continuar <ChevronRight className="h-4 w-4 ml-1" />
      </Button>
    </div>
  )
}
