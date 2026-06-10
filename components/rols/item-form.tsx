'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PlusIcon } from '@heroicons/react/24/solid'
import type { RolItemInput } from '@/lib/validations/rol'

interface ItemFormProps { onAdd: (item: RolItemInput) => void }

const emptyItem = { description: '', color: '', defect: '', observation: '' }

export function ItemForm({ onAdd }: ItemFormProps) {
  const [item, setItem] = useState(emptyItem)
  const [error, setError] = useState('')

  function handleAdd() {
    if (!item.description.trim()) { setError('Descrição da peça é obrigatória'); return }
    setError('')
    onAdd({
      description: item.description.trim(),
      color: item.color.trim() || undefined,
      defect: item.defect.trim() || undefined,
      observation: item.observation.trim() || undefined,
    })
    setItem(emptyItem)
  }

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Adicionar Peça</h3>
      {error && <p className="text-red-600 font-medium text-xs bg-red-50 p-2 rounded-lg">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {([
          { key: 'description', label: 'Descrição *', placeholder: 'ex: Camisa, Calça jeans...' },
          { key: 'color', label: 'Cor', placeholder: 'ex: Azul, Branca...' },
          { key: 'defect', label: 'Defeito', placeholder: 'ex: Mancha no colarinho...' },
          { key: 'observation', label: 'Observação', placeholder: 'ex: Não centrifugar...' },
        ] satisfies { key: keyof typeof emptyItem; label: string; placeholder: string }[]).map(({ key, label, placeholder }) => (
          <div key={key} className="space-y-1.5">
            <Label htmlFor={`item-${key}`} className="text-xs font-semibold text-slate-600">{label}</Label>
            <Input
              id={`item-${key}`}
              value={item[key]}
              onChange={(e) => setItem((p) => ({ ...p, [key]: e.target.value }))}
              placeholder={placeholder}
              className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg text-sm h-10 transition-all shadow-sm"
            />
          </div>
        ))}
      </div>
      <Button type="button" onClick={handleAdd}
        className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg transition-all shadow-sm">
        <PlusIcon className="h-5 w-5 mr-1.5" /> Adicionar Peça
      </Button>
    </div>
  )
}
