'use client'

import { useState } from 'react'
import { ItemForm } from './item-form'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import type { RolItemInput } from '@/lib/validations/rol'

interface StepItemsProps {
  items: RolItemInput[]
  onConfirm: (items: RolItemInput[], notes: string) => void
  onBack: () => void
}

export function StepItems({ items: initialItems, onConfirm, onBack }: StepItemsProps) {
  const [items, setItems] = useState<RolItemInput[]>(initialItems)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  function handleAdd(item: RolItemInput) { setItems((p) => [...p, item]); setError('') }
  function handleRemove(i: number) { setItems((p) => p.filter((_, idx) => idx !== i)) }

  function handleConfirm() {
    if (items.length === 0) { setError('Adicione pelo menos uma peça ao rol.'); return }
    onConfirm(items, notes)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white">
        Peças do Rol
        {items.length > 0 && (
          <span className="ml-2 text-sm font-normal text-blue-400">
            ({items.length} peça{items.length !== 1 ? 's' : ''})
          </span>
        )}
      </h2>
      <ItemForm onAdd={handleAdd} />
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {items.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Peças adicionadas</p>
          {items.map((item, i) => (
            <div key={i} className="flex items-start justify-between bg-slate-800 rounded-lg px-4 py-3">
              <div className="space-y-0.5">
                <p className="text-white font-medium text-sm">{item.description}</p>
                <div className="flex flex-wrap gap-x-3 text-xs text-slate-400">
                  {item.color && <span>Cor: {item.color}</span>}
                  {item.defect && <span className="text-amber-400">Defeito: {item.defect}</span>}
                  {item.observation && <span>Obs: {item.observation}</span>}
                </div>
              </div>
              <button type="button" onClick={() => handleRemove(i)}
                className="text-slate-600 hover:text-red-400 transition-colors ml-3 mt-0.5">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="rol-notes" className="text-sm text-slate-400">Observações Gerais (opcional)</Label>
        <Textarea id="rol-notes" value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="Alguma instrução especial para este rol..."
          className="bg-slate-800 border-slate-700 text-white resize-none text-sm" rows={2} />
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}
          className="border-slate-700 text-slate-300 hover:bg-slate-800">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <Button onClick={handleConfirm} disabled={items.length === 0}
          className="flex-1 bg-blue-600 hover:bg-blue-500 text-white">
          Revisar <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  )
}
