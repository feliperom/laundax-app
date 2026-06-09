'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Loader2, MapPin, ChevronDown, ChevronUp } from 'lucide-react'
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
          className="text-lg font-semibold text-white flex items-center gap-2"
        >
          <MapPin size={18} className="text-indigo-400" />
          Endereços
        </h2>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          aria-expanded={showForm}
          aria-controls="address-form"
          aria-label={showForm ? 'Fechar formulário de endereço' : 'Adicionar endereço'}
        >
          {showForm ? (
            <>
              <ChevronUp size={16} /> Fechar
            </>
          ) : (
            <>
              <Plus size={16} /> Adicionar
            </>
          )}
        </button>
      </div>

      {/* Add address form */}
      {showForm && (
        <form
          id="address-form"
          action={handleAddAddress}
          className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="label" className="text-slate-300 text-sm">
                Rótulo
              </Label>
              <Input
                id="label"
                name="label"
                defaultValue="Principal"
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="zip_code" className="text-slate-300 text-sm">
                CEP *
              </Label>
              <Input
                id="zip_code"
                name="zip_code"
                placeholder="00000-000"
                required
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="street" className="text-slate-300 text-sm">
                Rua *
              </Label>
              <Input
                id="street"
                name="street"
                placeholder="Nome da rua"
                required
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="number" className="text-slate-300 text-sm">
                Número *
              </Label>
              <Input
                id="number"
                name="number"
                placeholder="123"
                required
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="complement" className="text-slate-300 text-sm">
                Complemento
              </Label>
              <Input
                id="complement"
                name="complement"
                placeholder="Apto, sala..."
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="neighborhood" className="text-slate-300 text-sm">
                Bairro
              </Label>
              <Input
                id="neighborhood"
                name="neighborhood"
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="city" className="text-slate-300 text-sm">
                Cidade *
              </Label>
              <Input
                id="city"
                name="city"
                required
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state" className="text-slate-300 text-sm">
                Estado *
              </Label>
              <Input
                id="state"
                name="state"
                placeholder="SP"
                maxLength={2}
                required
                className="bg-white/5 border-white/10 text-white uppercase"
              />
            </div>
          </div>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
              <p role="alert" className="text-red-400 text-sm">
                {error}
              </p>
            </div>
          )}
          <Button
            type="submit"
            disabled={isPending}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 size={16} className="animate-spin mr-2" />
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
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
          <p role="alert" className="text-red-400 text-sm">
            {deleteError}
          </p>
        </div>
      )}

      {initialAddresses.length === 0 && !showForm && (
        <p className="text-slate-500 text-sm">Nenhum endereço cadastrado.</p>
      )}

      <ul className="space-y-3" aria-label="Lista de endereços">
        {initialAddresses.map((addr) => (
          <li
            key={addr.id}
            className="flex items-start justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4"
          >
            <div>
              <p className="text-sm font-medium text-white">{addr.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {addr.street}, {addr.number}
                {addr.complement ? `, ${addr.complement}` : ''}
              </p>
              <p className="text-xs text-slate-400">
                {addr.neighborhood ? `${addr.neighborhood} — ` : ''}
                {addr.city}/{addr.state} — {addr.zip_code}
              </p>
            </div>
            {confirmId === addr.id ? (
              <span className="flex items-center gap-1 text-xs mt-1">
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  disabled={isPending}
                  className="text-red-400 hover:text-red-300 font-medium disabled:opacity-50"
                >
                  Confirmar
                </button>
                <span className="text-slate-600">/</span>
                <button
                  onClick={() => setConfirmId(null)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  Cancelar
                </button>
              </span>
            ) : (
              <button
                onClick={() => setConfirmId(addr.id)}
                disabled={isPending}
                className="text-slate-400 hover:text-red-400 transition-colors p-1 disabled:opacity-50 flex-shrink-0"
                aria-label={`Excluir endereço ${addr.label}`}
              >
                {isPending && deletingId === addr.id ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
