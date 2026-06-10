'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle, TriangleAlert } from 'lucide-react'
import { createFranchise } from '@/app/actions/franchises'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function FranchiseForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsPending(true)
    setError(null)
    const result = await createFranchise(formData)

    if (result?.error) {
      setError(result.error)
      setIsPending(false)
    } else {
      router.push('/dashboard/franchises')
    }
  }

  return (
    <form action={handleSubmit} className="max-w-lg space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-sm font-semibold text-slate-700">
          Nome da Franquia <span aria-hidden className="text-red-500">*</span>
        </Label>
        <Input
          id="name"
          name="name"
          type="text"
          required
          placeholder="Ex: Matriz Centro"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 shadow-sm">
          <div className="flex gap-2 text-red-600">
            <TriangleAlert aria-hidden className="size-5 flex-shrink-0" />
            <p role="alert" className="text-sm font-medium">{error}</p>
          </div>
        </div>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="w-full">
        {isPending && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
        {isPending ? 'Salvando...' : 'Criar Franquia'}
      </Button>
    </form>
  )
}
