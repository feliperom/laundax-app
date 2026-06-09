'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus } from 'lucide-react'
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
    <div className="bg-slate-800 rounded-xl p-4 space-y-4">
      <h3 className="text-sm font-semibold text-slate-300">Adicionar Peça</h3>
      {error && <p className="text-red-400 text-xs">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {([
          { key: 'description', label: 'Descrição *', placeholder: 'ex: Camisa, Calça jeans...' },
          { key: 'color', label: 'Cor', placeholder: 'ex: Azul, Branca...' },
          { key: 'defect', label: 'Defeito', placeholder: 'ex: Mancha no colarinho...' },
          { key: 'observation', label: 'Observação', placeholder: 'ex: Não centrifugar...' },
        ] as const).map(({ key, label, placeholder }) => (
          <div key={key} className="space-y-1">
            <Label htmlFor={`item-${key}`} className="text-xs text-slate-400">{label}</Label>
            <Input
              id={`item-${key}`}
              value={(item as any)[key]}
              onChange={(e) => setItem((p) => ({ ...p, [key]: e.target.value }))}
              placeholder={placeholder}
              className="bg-slate-700 border-slate-600 text-white text-sm h-9"
            />
          </div>
        ))}
      </div>
      <Button type="button" onClick={handleAdd} size="sm"
        className="bg-blue-600 hover:bg-blue-500 text-white">
        <Plus className="h-4 w-4 mr-1" /> Adicionar Peça
      </Button>
    </div>
  )
}
