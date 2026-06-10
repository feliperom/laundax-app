'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ArrowPathIcon } from '@heroicons/react/24/solid'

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
    <form action={handleSubmit} className="space-y-5 max-w-lg bg-card p-6 rounded-lg border border-border shadow-sm">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-slate-700 text-sm font-semibold">
          Nome do pacote
        </Label>
        <Input
          id="name"
          name="name"
          placeholder="Ex: Pacote Básico"
          defaultValue={defaultValues?.name}
          required
          className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-slate-700 text-sm font-semibold">
          Descrição (opcional)
        </Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Detalhes do pacote..."
          defaultValue={defaultValues?.description ?? ''}
          rows={3}
          className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all resize-none"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="price_display" className="text-slate-700 text-sm font-semibold">
          Preço (R$)
        </Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium text-sm">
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
            className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all pl-9"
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
          className="h-4 w-4 rounded border-slate-300 bg-white text-primary focus:ring-primary"
        />
        <Label htmlFor="active" className="text-slate-700 font-semibold cursor-pointer">
          Pacote ativo
        </Label>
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
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
      >
        {isPending ? (
          <>
            <ArrowPathIcon className="animate-spin w-5 h-5 mr-2" />
            Salvando...
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  )
}
