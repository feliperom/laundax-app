'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

interface CustomerFormProps {
  action: (formData: FormData) => Promise<{ error?: string } | void>
  defaultValues?: {
    name?: string
    phone?: string | null
    email?: string | null
  }
  submitLabel: string
}

export function CustomerForm({ action, defaultValues, submitLabel }: CustomerFormProps) {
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

  return (
    <form action={handleSubmit} className="space-y-5 max-w-lg">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-slate-300">Nome *</Label>
        <Input
          id="name"
          name="name"
          placeholder="Nome completo do cliente"
          defaultValue={defaultValues?.name}
          required
          className="bg-white/5 border-white/10 text-white placeholder:text-slate-500"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone" className="text-slate-300">Telefone</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          placeholder="(11) 99999-9999"
          defaultValue={defaultValues?.phone ?? ''}
          className="bg-white/5 border-white/10 text-white placeholder:text-slate-500"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-slate-300">E-mail</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="cliente@email.com"
          defaultValue={defaultValues?.email ?? ''}
          className="bg-white/5 border-white/10 text-white placeholder:text-slate-500"
        />
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
          <p role="alert" className="text-red-400 text-sm">{error}</p>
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
