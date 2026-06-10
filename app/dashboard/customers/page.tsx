import Link from 'next/link'
import type { Metadata } from 'next'
import { Plus } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'
import { getCustomers } from '@/app/actions/customers'
import { CUSTOMERS_PAGE_SIZE } from '@/lib/customers'
import { PaginationNav, parsePage } from '@/components/ui/pagination-nav'
import { CustomerList } from './CustomerList'

export const metadata: Metadata = {
  title: 'Clientes',
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const data = await getProfile()
  if (!data) redirect('/login')

  const { page: pageParam } = await searchParams
  const page = parsePage(pageParam)

  const isAdmin = data.profile?.role === 'admin_master'
  const { customers, total } = await getCustomers(page)
  const pageCount = Math.ceil(total / CUSTOMERS_PAGE_SIZE)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Clientes</h1>
          <p className="text-slate-500 mt-1 font-medium">{total} cliente(s)</p>
        </div>
        <Link
          href="/dashboard/customers/new"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
        >
          <Plus aria-hidden className="size-5" /> Novo Cliente
        </Link>
      </div>
      <CustomerList customers={customers} showFranchise={isAdmin} />
      <PaginationNav page={page} pageCount={pageCount} basePath="/dashboard/customers" />
    </div>
  )
}
