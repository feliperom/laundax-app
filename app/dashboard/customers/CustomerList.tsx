'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, Pencil, Trash2, Loader2, Phone, Mail } from 'lucide-react'
import { deleteCustomer } from '@/app/actions/customers'

type Customer = {
  id: string
  name: string
  phone: string | null
  email: string | null
  franchise_id: string
  created_at: string
}

export function CustomerList({ customers }: { customers: Customer[] }) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function confirmDelete(id: string) {
    setConfirmId(id)
    setDeleteError(null)
  }

  function handleDelete(id: string) {
    setDeletingId(id)
    setConfirmId(null)
    startTransition(async () => {
      const result = await deleteCustomer(id)
      if (result?.error) {
        setDeleteError(result.error)
      } else {
        router.refresh()
      }
      setDeletingId(null)
    })
  }

  if (customers.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-400">Nenhum cliente cadastrado ainda.</p>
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
      {customers.map((customer) => (
        <div
          key={customer.id}
          className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 hover:bg-white/5 transition-all"
        >
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white truncate">{customer.name}</p>
            <div className="flex items-center gap-4 mt-1">
              {customer.phone && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Phone size={12} /> {customer.phone}
                </span>
              )}
              {customer.email && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Mail size={12} /> {customer.email}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/customers/${customer.id}`}
              className="text-slate-400 hover:text-slate-200 transition-colors p-1"
              aria-label={`Ver detalhes de ${customer.name}`}
            >
              <Eye size={16} />
            </Link>
            <Link
              href={`/dashboard/customers/${customer.id}/edit`}
              className="text-slate-400 hover:text-slate-200 transition-colors p-1"
              aria-label={`Editar ${customer.name}`}
            >
              <Pencil size={16} />
            </Link>
            {confirmId === customer.id ? (
              <span className="flex items-center gap-1 text-xs">
                <button
                  onClick={() => handleDelete(customer.id)}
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
                onClick={() => confirmDelete(customer.id)}
                disabled={isPending}
                className="text-slate-400 hover:text-red-400 transition-colors p-1 disabled:opacity-50"
                aria-label={`Excluir ${customer.name}`}
              >
                {isPending && deletingId === customer.id ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
