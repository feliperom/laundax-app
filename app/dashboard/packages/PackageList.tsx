'use client'

import { useState, useTransition } from 'react'
import { PencilIcon, TrashIcon, ArrowPathIcon } from '@heroicons/react/24/solid'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { deletePackage } from '@/app/actions/packages'

type Package = {
  id: string
  name: string
  description: string | null
  price_cents: number
  active: boolean
  created_at: string
}

export function PackageList({ packages }: { packages: Package[] }) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function confirmDelete(id: string) {
    setConfirmId(id)
    setDeleteError(null)
  }

  function handleDelete(id: string) {
    setDeletingId(id)
    setConfirmId(null)
    startTransition(async () => {
      const result = await deletePackage(id)
      if (result?.error) {
        setDeleteError(result.error)
      }
      setDeletingId(null)
    })
  }

  if (packages.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-500 font-medium">Nenhum pacote cadastrado ainda.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {deleteError && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 shadow-sm">
          <p role="alert" className="text-red-600 text-sm font-medium">{deleteError}</p>
        </div>
      )}
      {packages.map((pkg) => (
        <div
          key={pkg.id}
          className="flex items-center gap-4 rounded-lg border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <p className="font-bold text-foreground text-lg truncate">{pkg.name}</p>
              <Badge
                variant={pkg.active ? 'default' : 'secondary'}
                className={
                  pkg.active
                    ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs px-2.5 py-0.5'
                    : 'bg-slate-100 text-slate-600 border border-slate-200 text-xs px-2.5 py-0.5'
                }
              >
                {pkg.active ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
            {pkg.description && (
              <p className="text-sm text-slate-500 mt-1 font-medium truncate">
                {pkg.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-6">
            <p className="text-foreground font-bold text-lg whitespace-nowrap">
              {(pkg.price_cents / 100).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </p>
              <div className="flex items-center gap-3">
                <Link
                  href={`/dashboard/packages/${pkg.id}/edit`}
                  className="text-slate-400 hover:text-indigo-600 transition-colors rounded-lg hover:bg-indigo-50 flex min-h-11 min-w-11 items-center justify-center"
                  aria-label={`Editar ${pkg.name}`}
                >
                  <PencilIcon className="w-5 h-5" />
                </Link>
                {confirmId === pkg.id ? (
                  <span className="flex items-center gap-2 text-xs">
                    <button
                      onClick={() => handleDelete(pkg.id)}
                      disabled={isPending}
                      className="text-red-600 hover:text-red-700 font-bold transition-colors disabled:opacity-50 px-2 py-1 rounded hover:bg-red-50"
                    >
                      Confirmar
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      onClick={() => setConfirmId(null)}
                      className="text-slate-500 hover:text-slate-700 font-medium transition-colors px-2 py-1 rounded hover:bg-slate-100"
                    >
                      Cancelar
                    </button>
                  </span>
                ) : (
                  <button
                    onClick={() => confirmDelete(pkg.id)}
                    disabled={isPending && deletingId === pkg.id}
                    className="text-slate-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50 disabled:opacity-50 flex min-h-11 min-w-11 items-center justify-center"
                    aria-label={`Excluir ${pkg.name}`}
                  >
                    {isPending && deletingId === pkg.id ? (
                      <ArrowPathIcon className="animate-spin w-5 h-5" />
                    ) : (
                      <TrashIcon className="w-5 h-5" />
                    )}
                  </button>
                )}
              </div>
          </div>
        </div>
      ))}
    </div>
  )
}
