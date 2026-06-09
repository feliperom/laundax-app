'use client'

import { useState, useTransition } from 'react'
import { Pencil, Trash2, Loader2 } from 'lucide-react'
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
        <p className="text-slate-400">Nenhum pacote cadastrado ainda.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {deleteError && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
          <p role="alert" className="text-red-400 text-sm">{deleteError}</p>
        </div>
      )}
      {packages.map((pkg) => (
        <div
          key={pkg.id}
          className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 hover:bg-white/5 transition-all"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-semibold text-white truncate">{pkg.name}</p>
              <Badge
                variant={pkg.active ? 'default' : 'secondary'}
                className={
                  pkg.active
                    ? 'bg-emerald-500/15 text-emerald-400 border-0 text-xs'
                    : 'bg-slate-500/15 text-slate-400 border-0 text-xs'
                }
              >
                {pkg.active ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
            {pkg.description && (
              <p className="text-sm text-slate-400 mt-0.5 truncate">
                {pkg.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-4">
            <p className="text-white font-semibold text-sm whitespace-nowrap">
              {(pkg.price_cents / 100).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </p>
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/packages/${pkg.id}/edit`}
                  className="text-slate-400 hover:text-slate-200 transition-colors p-1"
                  aria-label={`Editar ${pkg.name}`}
                >
                  <Pencil size={16} />
                </Link>
                {confirmId === pkg.id ? (
                  <span className="flex items-center gap-1 text-xs">
                    <button
                      onClick={() => handleDelete(pkg.id)}
                      disabled={isPending}
                      className="text-red-400 hover:text-red-300 font-medium transition-colors disabled:opacity-50"
                    >
                      Confirmar
                    </button>
                    <span className="text-slate-600">/</span>
                    <button
                      onClick={() => setConfirmId(null)}
                      className="text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      Cancelar
                    </button>
                  </span>
                ) : (
                  <button
                    onClick={() => confirmDelete(pkg.id)}
                    disabled={isPending && deletingId === pkg.id}
                    className="text-slate-400 hover:text-red-400 transition-colors p-1 disabled:opacity-50"
                    aria-label={`Excluir ${pkg.name}`}
                  >
                    {isPending && deletingId === pkg.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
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
