import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight, ArrowLeft, ClipboardList, Pencil, Plus } from 'lucide-react'
import { notFound, redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'
import { createClient } from '@/lib/supabase/server'
import { getCustomerById, getAddressesByCustomer } from '@/app/actions/customers'
import { formatDate, formatCents } from '@/lib/utils'
import { rolStatusPresentation } from '@/lib/rol-status'
import { Badge } from '@/components/ui/badge'
import { AddressSection } from './AddressSection'

export const metadata: Metadata = {
  title: 'Detalhes do Cliente',
}

interface CustomerRol {
  id: string
  status: string
  created_at: string
  price_cents: number
  packages: { name: string } | null
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const data = await getProfile()
  if (!data) redirect('/login')

  const supabase = await createClient()
  const [customer, addresses, rolsResult] = await Promise.all([
    getCustomerById(id),
    getAddressesByCustomer(id),
    supabase
      .from('rols')
      .select('id, status, created_at, price_cents, packages(name)')
      .eq('customer_id', id)
      .order('created_at', { ascending: false }),
  ])

  if (!customer) notFound()

  const rols = (rolsResult.data ?? []) as unknown as CustomerRol[]

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3 bg-card p-6 rounded-xl border border-border shadow-sm">
        <Link
          href="/dashboard/customers"
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          aria-label="Voltar para Clientes"
        >
          <ArrowLeft aria-hidden className="size-6" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-3xl font-extrabold text-foreground tracking-tight">{customer.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            {customer.franchises?.name && (
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                {customer.franchises.name}
              </span>
            )}
            {customer.phone && (
              <span className="text-sm font-medium text-slate-500">{customer.phone}</span>
            )}
            {customer.email && (
              <span className="text-sm font-medium text-slate-500">{customer.email}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard/rols/new?customer_id=${id}`}
            className="flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
          >
            <Plus aria-hidden className="size-4" /> Lançar Rol
          </Link>
          <Link
            href={`/dashboard/customers/${id}/edit`}
            className="flex min-h-11 items-center gap-2 rounded-lg border border-border bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
            aria-label={`Editar ${customer.name}`}
          >
            <Pencil aria-hidden className="size-4" /> Editar
          </Link>
        </div>
      </div>

      <AddressSection customerId={id} initialAddresses={addresses} />

      <section aria-labelledby="rols-heading" className="space-y-4">
        <h2 id="rols-heading" className="flex items-center gap-2 text-xl font-bold text-foreground">
          <ClipboardList aria-hidden className="size-5 text-primary" />
          Histórico de Rols
        </h2>
        {rols.length === 0 ? (
          <p className="font-medium text-slate-500">
            Nenhum rol lançado para este cliente.{' '}
            <Link href={`/dashboard/rols/new?customer_id=${id}`} className="font-semibold text-primary hover:text-primary/80">
              Lançar o primeiro →
            </Link>
          </p>
        ) : (
          <ul className="space-y-3" aria-label="Rols do cliente">
            {rols.map((rol) => {
              const s = rolStatusPresentation(rol.status)
              return (
                <li key={rol.id}>
                  <Link
                    href={`/dashboard/rols/${rol.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-foreground">{rol.packages?.name ?? '—'}</p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {formatDate(rol.created_at)} · {formatCents(rol.price_cents)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant="outline" className={`${s.badgeClasses} px-2.5 py-0.5 text-xs font-semibold`}>
                        {s.label}
                      </Badge>
                      <ChevronRight aria-hidden className="size-5 text-slate-400" />
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
