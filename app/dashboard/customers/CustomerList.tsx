'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PhoneIcon,
  EnvelopeIcon,
  ArrowPathIcon
} from '@heroicons/react/24/solid'
import { deleteCustomer } from '@/app/actions/customers'
import type { CustomerListItem } from '@/lib/customers'

interface CustomerListProps {
  customers: CustomerListItem[]
  showFranchise?: boolean
}

export function CustomerList({ customers, showFranchise = false }: CustomerListProps) {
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
        <p className="text-slate-500 font-medium">Nenhum cliente cadastrado ainda.</p>
        <Link
          href="/dashboard/customers/new"
          className="mt-3 inline-block font-semibold text-primary hover:text-primary/80"
        >
          Cadastrar o primeiro cliente →
        </Link>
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
      {customers.map((customer) => (
        <div
          key={customer.id}
          className="flex items-center gap-4 rounded-lg border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex-1 min-w-0">
            <p className="font-bold text-foreground text-lg truncate">{customer.name}</p>
            {showFranchise && customer.franchises?.name && (
              <span className="mt-1 inline-block max-w-full truncate rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                {customer.franchises.name}
              </span>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
              {customer.phone && (
                <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <PhoneIcon className="w-3.5 h-3.5 text-slate-400" /> {customer.phone}
                </span>
              )}
              {customer.email && (
                <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <EnvelopeIcon className="w-3.5 h-3.5 text-slate-400" /> {customer.email}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/dashboard/customers/${customer.id}`}
              className="text-slate-400 hover:text-indigo-600 transition-colors rounded-lg hover:bg-indigo-50 flex min-h-11 min-w-11 items-center justify-center"
              aria-label={`Ver detalhes de ${customer.name}`}
            >
              <EyeIcon className="w-5 h-5" />
            </Link>
            <Link
              href={`/dashboard/customers/${customer.id}/edit`}
              className="text-slate-400 hover:text-indigo-600 transition-colors rounded-lg hover:bg-indigo-50 flex min-h-11 min-w-11 items-center justify-center"
              aria-label={`Editar ${customer.name}`}
            >
              <PencilIcon className="w-5 h-5" />
            </Link>
            {confirmId === customer.id ? (
              <span className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => handleDelete(customer.id)}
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
                onClick={() => confirmDelete(customer.id)}
                disabled={isPending}
                className="text-slate-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50 disabled:opacity-50 flex min-h-11 min-w-11 items-center justify-center"
                aria-label={`Excluir ${customer.name}`}
              >
                {isPending && deletingId === customer.id ? (
                  <ArrowPathIcon className="animate-spin w-5 h-5" />
                ) : (
                  <TrashIcon className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
