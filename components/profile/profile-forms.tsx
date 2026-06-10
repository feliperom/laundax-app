'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowPathIcon, CheckCircleIcon } from '@heroicons/react/24/solid'
import { updateProfile, updatePassword } from '@/app/dashboard/profile/actions'

export function ProfileNameForm({ currentName }: { currentName: string }) {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSuccess(false)
    setError('')
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await updateProfile(formData)
      if (res?.error) setError(res.error)
      else setSuccess(true)
    })
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 max-w-md">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">Nome Completo</label>
        <input 
          name="full_name"
          type="text" 
          defaultValue={currentName}
          className="w-full rounded-lg border border-border px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          required
        />
      </div>
      {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
      {success && <p className="text-emerald-600 text-sm font-medium flex items-center gap-1"><CheckCircleIcon className="w-4 h-4" /> Nome atualizado com sucesso!</p>}
      <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-lg">
        {isPending ? <><ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" /> Salvando...</> : 'Salvar Nome'}
      </Button>
    </form>
  )
}

export function ProfilePasswordForm() {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSuccess(false)
    setError('')
    const formData = new FormData(e.currentTarget)
    const pass = formData.get('password') as string
    const confirm = formData.get('confirm_password') as string

    if (pass !== confirm) {
      setError('As senhas não coincidem.')
      return
    }

    startTransition(async () => {
      const res = await updatePassword(formData)
      if (res?.error) setError(res.error)
      else {
        setSuccess(true)
        // @ts-ignore
        e.target.reset()
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 max-w-md">
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">Nova Senha</label>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          className="w-full rounded-lg border border-border px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          minLength={8}
          required
        />
        <p className="text-xs text-slate-500 mt-1">Mínimo de 8 caracteres.</p>
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">Confirmar Nova Senha</label>
        <input
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          className="w-full rounded-lg border border-border px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          minLength={8}
          required
        />
      </div>
      {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
      {success && <p className="text-emerald-600 text-sm font-medium flex items-center gap-1"><CheckCircleIcon className="w-4 h-4" /> Senha atualizada com sucesso!</p>}
      <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-lg">
        {isPending ? <><ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" /> Atualizando...</> : 'Atualizar Senha'}
      </Button>
    </form>
  )
}
