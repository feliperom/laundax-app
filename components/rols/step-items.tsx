'use client'

import { useState } from 'react'
import { ItemForm } from './item-form'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { TrashIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid'
import type { RolItemInput } from '@/lib/validations/rol'

interface StepItemsProps {
  items: RolItemInput[]
  notes: string
  onConfirm: (items: RolItemInput[], notes: string) => void
  onBack: () => void
}

export function StepItems({ items: initialItems, notes: initialNotes, onConfirm, onBack }: StepItemsProps) {
  const [items, setItems] = useState<RolItemInput[]>(initialItems)
  const [notes, setNotes] = useState(initialNotes)
  const [error, setError] = useState('')

  function handleAdd(item: RolItemInput) { setItems((p) => [...p, item]); setError('') }
  function handleRemove(i: number) { setItems((p) => p.filter((_, idx) => idx !== i)) }

  function handleConfirm() {
    if (items.length === 0) { setError('Adicione pelo menos uma peça ao rol.'); return }
    onConfirm(items, notes)
  }

  return (
    <div className="space-y-6 bg-card p-6 rounded-lg border border-border shadow-sm">
      <h2 className="text-xl font-bold text-foreground">
        Peças do Rol
        {items.length > 0 && (
          <span className="ml-2 text-sm font-semibold text-primary/80">
            ({items.length} peça{items.length !== 1 ? 's' : ''})
          </span>
        )}
      </h2>
      <ItemForm onAdd={handleAdd} />
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm font-medium px-4 py-3 rounded-lg shadow-sm">
          {error}
        </div>
      )}
      {items.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Peças adicionadas</p>
          <div className="space-y-2">
            {items.map((item, i) => (
              <div key={i} className="flex items-start justify-between bg-slate-50 border border-slate-200 rounded-lg px-5 py-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="space-y-1">
                  <p className="text-foreground font-bold text-base">{item.description}</p>
                  <div className="flex flex-wrap gap-x-4 text-sm text-slate-600">
                    {item.color && <span>Cor: <span className="font-semibold text-slate-800">{item.color}</span></span>}
                    {item.defect && <span className="text-amber-700 font-semibold">Defeito: {item.defect}</span>}
                    {item.observation && <span>Obs: <span className="font-semibold text-slate-800">{item.observation}</span></span>}
                  </div>
                </div>
                <button type="button" onClick={() => handleRemove(i)}
                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors ml-3">
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="rol-notes" className="text-sm font-semibold text-slate-700">Observações Gerais (opcional)</Label>
        <Textarea id="rol-notes" value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="Alguma instrução especial para este rol..."
          className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg resize-none text-sm transition-all shadow-sm" rows={2} />
      </div>
      <div className="flex gap-3 pt-2">
        <Button variant="outline" onClick={onBack}
          className="border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold rounded-lg px-5 transition-all">
          <ChevronLeftIcon className="h-5 w-5 mr-1" /> Voltar
        </Button>
        <Button onClick={handleConfirm} disabled={items.length === 0}
          className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50">
          Revisar <ChevronRightIcon className="h-5 w-5 ml-1.5" />
        </Button>
      </div>
    </div>
  )
}
