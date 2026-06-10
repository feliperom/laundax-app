'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PlusIcon, TrashIcon, ArrowPathIcon, MapPinIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/solid'
import { createAddress, deleteAddress } from '@/app/actions/customers'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

type Address = {
  id: string
  label: string
  street: string
  number: string
  complement: string | null
  neighborhood: string | null
  city: string
  state: string
  zip_code: string
}

interface AddressSectionProps {
  customerId: string
  initialAddresses: Address[]
}

export function AddressSection({ customerId, initialAddresses }: AddressSectionProps) {
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleAddAddress(formData: FormData) {
    setError(null)
    startTransition(async () => {
      const result = await createAddress(customerId, formData)
      if (result?.error) {
        setError(result.error)
      } else {
        router.refresh()
        setShowForm(false)
      }
    })
  }

  function handleDeleteAddress(id: string) {
    setDeletingId(id)
    setConfirmId(null)
    startTransition(async () => {
      const result = await deleteAddress(id, customerId)
      if (result?.error) {
        setDeleteError(result.error)
      } else {
        router.refresh()
      }
      setDeletingId(null)
    })
  }

  return (
    <section aria-labelledby="addresses-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2
          id="addresses-heading"
          className="text-xl font-bold text-foreground flex items-center gap-2"
        >
          <MapPinIcon className="w-5 h-5 text-primary" />
          Endereços
        </h2>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
          aria-expanded={showForm}
          aria-controls="address-form"
          aria-label={showForm ? 'Fechar formulário de endereço' : 'Adicionar endereço'}
        >
          {showForm ? (
            <>
              <ChevronUpIcon className="w-4 h-4" /> Fechar
            </>
          ) : (
            <>
              <PlusIcon className="w-4 h-4" /> Adicionar
            </>
          )}
        </button>
      </div>

      {/* Add address form */}
      {showForm && (
        <form
          id="address-form"
          action={handleAddAddress}
          className="rounded-lg border border-border bg-card p-6 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="label" className="text-slate-700 text-sm font-semibold">
                Rótulo
              </Label>
              <Input
                id="label"
                name="label"
                defaultValue="Principal"
                className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="zip_code" className="text-slate-700 text-sm font-semibold">
                CEP *
              </Label>
              <Input
                id="zip_code"
                name="zip_code"
                placeholder="00000-000"
                required
                className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="street" className="text-slate-700 text-sm font-semibold">
                Rua *
              </Label>
              <Input
                id="street"
                name="street"
                placeholder="Nome da rua"
                required
                className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="number" className="text-slate-700 text-sm font-semibold">
                Número *
              </Label>
              <Input
                id="number"
                name="number"
                placeholder="123"
                required
                className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="complement" className="text-slate-700 text-sm font-semibold">
                Complemento
              </Label>
              <Input
                id="complement"
                name="complement"
                placeholder="Apto, sala..."
                className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="neighborhood" className="text-slate-700 text-sm font-semibold">
                Bairro
              </Label>
              <Input
                id="neighborhood"
                name="neighborhood"
                className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="city" className="text-slate-700 text-sm font-semibold">
                Cidade *
              </Label>
              <Input
                id="city"
                name="city"
                required
                className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state" className="text-slate-700 text-sm font-semibold">
                Estado *
              </Label>
              <Input
                id="state"
                name="state"
                placeholder="SP"
                maxLength={2}
                required
                className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all uppercase"
              />
            </div>
          </div>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 shadow-sm">
              <p role="alert" className="text-red-600 text-sm font-medium">
                {error}
              </p>
            </div>
          )}
          <Button
            type="submit"
            disabled={isPending}
            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg px-6 transition-all shadow-sm hover:shadow-md disabled:opacity-50"
          >
            {isPending ? (
              <>
                <ArrowPathIcon className="animate-spin w-4 h-4 mr-2" />
                Salvando...
              </>
            ) : (
              'Salvar Endereço'
            )}
          </Button>
        </form>
      )}

      {/* Delete error */}
      {deleteError && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 shadow-sm">
          <p role="alert" className="text-red-600 text-sm font-medium">
            {deleteError}
          </p>
        </div>
      )}

      {initialAddresses.length === 0 && !showForm && (
        <p className="text-slate-500 font-medium">Nenhum endereço cadastrado.</p>
      )}

      <ul className="space-y-3" aria-label="Lista de endereços">
        {initialAddresses.map((addr) => (
          <li
            key={addr.id}
            className="flex items-start justify-between rounded-lg border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all"
          >
            <div>
              <p className="text-base font-bold text-foreground">{addr.label}</p>
              <p className="text-sm text-slate-500 font-medium mt-1">
                {addr.street}, {addr.number}
                {addr.complement ? `, ${addr.complement}` : ''}
              </p>
              <p className="text-sm text-slate-500 font-medium mt-0.5">
                {addr.neighborhood ? `${addr.neighborhood} — ` : ''}
                {addr.city}/{addr.state} — {addr.zip_code}
              </p>
            </div>
            {confirmId === addr.id ? (
              <span className="flex items-center gap-2 text-xs mt-1">
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  disabled={isPending}
                  className="text-red-600 hover:text-red-700 font-bold disabled:opacity-50 px-2 py-1 rounded hover:bg-red-50"
                >
                  Confirmar
                </button>
                <span className="text-slate-300">|</span>
                <button
                  onClick={() => setConfirmId(null)}
                  className="text-slate-500 hover:text-slate-700 font-medium px-2 py-1 rounded hover:bg-slate-100"
                >
                  Cancelar
                </button>
              </span>
            ) : (
              <button
                onClick={() => setConfirmId(addr.id)}
                disabled={isPending}
                className="text-slate-400 hover:text-red-600 transition-colors p-1.5 rounded-lg hover:bg-red-50 disabled:opacity-50 flex-shrink-0 flex min-h-11 min-w-11 items-center justify-center"
                aria-label={`Excluir endereço ${addr.label}`}
              >
                {isPending && deletingId === addr.id ? (
                  <ArrowPathIcon className="animate-spin w-5 h-5" />
                ) : (
                  <TrashIcon className="w-5 h-5" />
                )}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
