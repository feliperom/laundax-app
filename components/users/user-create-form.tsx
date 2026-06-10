'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { createUser } from '@/app/dashboard/users/new/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { ArrowPathIcon, CheckCircleIcon } from '@heroicons/react/24/solid'

interface Franchise { id: string; name: string }

interface CreateUserState {
  error?: string
  success?: boolean
  email?: string
}

const initialState: CreateUserState = {}

export function UserCreateForm({ franchises }: { franchises: Franchise[] }) {
  const [state, formAction, isPending] = useActionState(createUser, initialState)

  if (state?.success) {
    return (
      <div className="max-w-lg bg-emerald-50 border border-emerald-200 rounded-lg p-8 text-center space-y-4 shadow-sm">
        <CheckCircleIcon className="h-12 w-12 text-emerald-500 mx-auto" />
        <div>
          <p className="text-emerald-900 font-bold text-lg">Usuário criado com sucesso!</p>
          <p className="text-emerald-700 text-sm mt-1 font-medium">
            <strong className="text-emerald-900">{state.email}</strong> já pode fazer login.
          </p>
        </div>
        <Link
          href="/dashboard/users"
          className="mt-2 flex min-h-11 w-full items-center justify-center rounded-lg bg-emerald-600 font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          Voltar para Usuários
        </Link>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-5 max-w-lg bg-card p-6 rounded-lg border border-border shadow-sm">
      {state?.error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm font-medium px-4 py-3 rounded-lg shadow-sm">
          {state.error}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="full_name" className="text-slate-700 text-sm font-semibold">Nome completo *</Label>
        <Input id="full_name" name="full_name" required placeholder="João da Silva"
          className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email" className="text-slate-700 text-sm font-semibold">E-mail *</Label>
        <Input id="email" name="email" type="email" required placeholder="joao@laundax.com.br"
          className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password" className="text-slate-700 text-sm font-semibold">Senha inicial *</Label>
        <Input id="password" name="password" type="password" required minLength={8}
          placeholder="Mínimo 8 caracteres"
          className="bg-white border-slate-300 text-foreground placeholder:text-slate-400 focus:border-primary focus:ring-primary/20 rounded-lg transition-all" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role" className="text-slate-700 text-sm font-semibold">Papel *</Label>
        <Select name="role" defaultValue="franchisee">
          <SelectTrigger id="role" className="bg-white border-slate-300 text-foreground rounded-lg">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-white border-slate-200 rounded-lg shadow-lg">
            <SelectItem value="franchisee" className="text-slate-700 focus:bg-slate-100 font-medium">Franqueado</SelectItem>
            <SelectItem value="admin_master" className="text-slate-700 focus:bg-slate-100 font-medium">Admin Master</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {franchises.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="franchise_id" className="text-slate-700 text-sm font-semibold">Franquia</Label>
          <Select name="franchise_id">
            <SelectTrigger id="franchise_id" className="bg-white border-slate-300 text-foreground rounded-lg">
              <SelectValue placeholder="Selecionar franquia..." />
            </SelectTrigger>
            <SelectContent className="bg-white border-slate-200 rounded-lg shadow-lg">
              {franchises.map((f) => (
                <SelectItem key={f.id} value={f.id} className="text-slate-700 focus:bg-slate-100 font-medium">
                  {f.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <Button type="submit" disabled={isPending}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50">
        {isPending ? <><ArrowPathIcon className="mr-2 h-5 w-5 animate-spin" /> Criando...</> : 'Criar Usuário'}
      </Button>
    </form>
  )
}
