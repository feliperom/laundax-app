'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LoaderCircle } from 'lucide-react'

interface Franchise {
  id: string
  name: string
}

interface CustomerFormData {
  name?: string
  phone?: string | null
  email?: string | null
  franchiseId?: string
}

interface CustomerFormProps {
  initialData?: CustomerFormData
  action: (formData: FormData) => Promise<{ error?: string; success?: boolean }>
  submitLabel?: string
  isAdmin?: boolean
  franchises?: Franchise[]
}

export function CustomerForm({ initialData, action, submitLabel = 'Salvar', isAdmin, franchises }: CustomerFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(formData: FormData) {
    setError(null)
    startTransition(async () => {
      const result = await action(formData)
      if (result && 'error' in result && result.error) {
        setError(result.error)
      }
    })
  }

  return (
    <form action={handleSubmit} className="space-y-5 max-w-lg bg-card p-6 rounded-xl border border-border shadow-sm">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-slate-700 text-sm font-semibold">Nome *</Label>
        <Input
          id="name"
          name="name"
          placeholder="Nome completo do cliente"
          defaultValue={initialData?.name}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone" className="text-slate-700 text-sm font-semibold">Telefone</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="(11) 99999-9999"
          defaultValue={initialData?.phone ?? ''}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-slate-700 text-sm font-semibold">E-mail</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="cliente@email.com"
          defaultValue={initialData?.email ?? ''}
        />
      </div>

      {isAdmin && franchises && franchises.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="franchise_id" className="text-slate-700 text-sm font-semibold">Microfranquia *</Label>
          <select
            id="franchise_id"
            name="franchise_id"
            defaultValue={initialData?.franchiseId ?? ''}
            required
            className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-9 md:text-sm"
          >
            <option value="">Selecione uma microfranquia...</option>
            {franchises.map((franchise) => (
              <option key={franchise.id} value={franchise.id}>{franchise.name}</option>
            ))}
          </select>
          <p className="text-xs text-slate-500">Todo cliente pertence a uma microfranquia.</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 shadow-sm">
          <p role="alert" className="text-red-600 text-sm font-medium">{error}</p>
        </div>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="w-full font-semibold shadow-md">
        {isPending ? (
          <>
            <LoaderCircle aria-hidden className="size-5 animate-spin" />
            Salvando...
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  )
}
