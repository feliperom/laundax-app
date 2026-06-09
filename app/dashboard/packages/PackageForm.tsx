'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2 } from 'lucide-react'

interface PackageFormProps {
  action: (formData: FormData) => Promise<{ error?: string } | void>
  defaultValues?: {
    name?: string
    description?: string | null
    price_cents?: number
    active?: boolean
  }
  submitLabel: string
}

export function PackageForm({ action, defaultValues, submitLabel }: PackageFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(formData: FormData) {
    setError(null)
    startTransition(async () => {
      const result = await action(formData)
      if (result && 'error' in result && result.error) {
        setError(result.error)
      }
    })
  }

  // Format price_cents to BRL display value (e.g. 2990 -> "29.90")
  const defaultPriceDisplay =
    defaultValues?.price_cents != null
      ? (defaultValues.price_cents / 100).toFixed(2)
      : ''

  return (
    <form action={handleSubmit} className="space-y-5 max-w-lg">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-slate-300">
          Nome do pacote
        </Label>
        <Input
          id="name"
          name="name"
          placeholder="Ex: Pacote Básico"
          defaultValue={defaultValues?.name}
          required
          className="bg-white/5 border-white/10 text-white placeholder:text-slate-500"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-slate-300">
          Descrição (opcional)
        </Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Detalhes do pacote..."
          defaultValue={defaultValues?.description ?? ''}
          rows={3}
          className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 resize-none"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="price_display" className="text-slate-300">
          Preço (R$)
        </Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
            R$
          </span>
          <Input
            id="price_display"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            defaultValue={defaultPriceDisplay}
            onChange={(e) => {
              const cents = Math.round(parseFloat(e.target.value || '0') * 100)
              const hiddenField = e.target.form?.elements.namedItem(
                'price_cents'
              ) as HTMLInputElement | null
              if (hiddenField) hiddenField.value = String(cents)
            }}
            className="bg-white/5 border-white/10 text-white pl-10"
          />
          <input
            type="hidden"
            name="price_cents"
            defaultValue={defaultValues?.price_cents ?? 0}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          id="active"
          name="active"
          type="checkbox"
          defaultChecked={defaultValues?.active ?? true}
          className="h-4 w-4 rounded border-white/20 bg-white/5 text-indigo-500"
        />
        <Label htmlFor="active" className="text-slate-300 cursor-pointer">
          Pacote ativo
        </Label>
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
        className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all shadow-lg shadow-indigo-600/25 disabled:opacity-50"
      >
        {isPending ? (
          <>
            <Loader2 size={16} className="animate-spin mr-2" />
            Salvando...
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  )
}
