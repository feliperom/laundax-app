'use client'

import { useState, useTransition } from 'react'
import { Building2, Check, LoaderCircle, Pencil, Trash2, X } from 'lucide-react'
import { updateFranchise, deleteFranchise } from '@/app/actions/franchises'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatDate } from '@/lib/utils'

interface Franchise {
  id: string
  name: string
  created_at: string
}

export function FranchiseList({ franchises }: { franchises: Franchise[] }) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleRename(id: string, formData: FormData) {
    setError(null)
    setBusyId(id)
    startTransition(async () => {
      const result = await updateFranchise(id, formData)
      if (result?.error) setError(result.error)
      else setEditingId(null)
      setBusyId(null)
    })
  }

  function handleDelete(id: string) {
    setError(null)
    setConfirmId(null)
    setBusyId(id)
    startTransition(async () => {
      const result = await deleteFranchise(id)
      if (result?.error) setError(result.error)
      setBusyId(null)
    })
  }

  if (franchises.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <Building2 aria-hidden className="mx-auto mb-3 size-12 text-slate-300" />
        <p className="font-medium text-slate-500">Nenhuma franquia cadastrada ainda.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 shadow-sm">
          <p role="alert" className="text-sm font-medium text-red-600">{error}</p>
        </div>
      )}
      <div className="divide-y divide-border rounded-xl border border-border bg-card shadow-sm">
        {franchises.map((franchise) => (
          <div key={franchise.id} className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-slate-50">
            {editingId === franchise.id ? (
              <form
                action={(formData) => handleRename(franchise.id, formData)}
                className="flex flex-1 items-center gap-2"
              >
                <Input
                  name="name"
                  defaultValue={franchise.name}
                  required
                  autoFocus
                  aria-label="Novo nome da franquia"
                  className="max-w-xs"
                />
                <Button type="submit" size="icon" disabled={isPending} aria-label="Salvar nome">
                  {busyId === franchise.id ? (
                    <LoaderCircle aria-hidden className="animate-spin" />
                  ) : (
                    <Check aria-hidden />
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setEditingId(null)}
                  aria-label="Cancelar edição"
                >
                  <X aria-hidden />
                </Button>
              </form>
            ) : (
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-foreground">{franchise.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">Criada em {formatDate(franchise.created_at)}</p>
              </div>
            )}

            {editingId !== franchise.id && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setEditingId(franchise.id); setError(null) }}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                  aria-label={`Renomear ${franchise.name}`}
                >
                  <Pencil aria-hidden className="size-5" />
                </button>
                {confirmId === franchise.id ? (
                  <span className="flex items-center gap-2 text-xs">
                    <button
                      onClick={() => handleDelete(franchise.id)}
                      disabled={isPending}
                      className="rounded-lg px-2 py-2 font-bold text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                    >
                      Confirmar exclusão
                    </button>
                    <button
                      onClick={() => setConfirmId(null)}
                      className="rounded-lg px-2 py-2 font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                    >
                      Cancelar
                    </button>
                  </span>
                ) : (
                  <button
                    onClick={() => setConfirmId(franchise.id)}
                    disabled={isPending}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    aria-label={`Excluir ${franchise.name}`}
                  >
                    {busyId === franchise.id ? (
                      <LoaderCircle aria-hidden className="size-5 animate-spin" />
                    ) : (
                      <Trash2 aria-hidden className="size-5" />
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
