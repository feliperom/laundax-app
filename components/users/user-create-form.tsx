'use client'

import { useActionState } from 'react'
import { createUser } from '@/app/dashboard/users/new/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Loader2, CheckCircle2 } from 'lucide-react'

interface Franchise { id: string; name: string }
const initialState: any = { error: '', success: false, email: '' }

export function UserCreateForm({ franchises }: { franchises: Franchise[] }) {
  const [state, formAction, isPending] = useActionState(createUser, initialState)

  if (state?.success) {
    return (
      <div className="max-w-lg bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6 text-center space-y-3">
        <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
        <p className="text-white font-semibold">Usuário criado com sucesso!</p>
        <p className="text-slate-400 text-sm">
          <strong>{state.email}</strong> já pode fazer login.
        </p>
        <Button onClick={() => window.history.back()}
          className="bg-emerald-600 hover:bg-emerald-500 text-white">
          Voltar
        </Button>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-5 max-w-lg">
      {state?.error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
          {state.error}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="full_name" className="text-slate-300">Nome completo *</Label>
        <Input id="full_name" name="full_name" required placeholder="João da Silva"
          className="bg-slate-800 border-slate-700 text-white" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email" className="text-slate-300">E-mail *</Label>
        <Input id="email" name="email" type="email" required placeholder="joao@laundax.com.br"
          className="bg-slate-800 border-slate-700 text-white" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password" className="text-slate-300">Senha inicial *</Label>
        <Input id="password" name="password" type="password" required minLength={8}
          placeholder="Mínimo 8 caracteres"
          className="bg-slate-800 border-slate-700 text-white" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role" className="text-slate-300">Papel *</Label>
        <Select name="role" defaultValue="franchisee">
          <SelectTrigger id="role" className="bg-slate-800 border-slate-700 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="franchisee" className="text-white focus:bg-slate-700">Franqueado</SelectItem>
            <SelectItem value="admin_master" className="text-white focus:bg-slate-700">Admin Master</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {franchises.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="franchise_id" className="text-slate-300">Franquia</Label>
          <Select name="franchise_id">
            <SelectTrigger id="franchise_id" className="bg-slate-800 border-slate-700 text-white">
              <SelectValue placeholder="Selecionar franquia..." />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              {franchises.map((f) => (
                <SelectItem key={f.id} value={f.id} className="text-white focus:bg-slate-700">
                  {f.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <Button type="submit" disabled={isPending}
        className="bg-blue-600 hover:bg-blue-500 text-white w-full">
        {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Criando...</> : 'Criar Usuário'}
      </Button>
    </form>
  )
}
