import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationNavProps {
  page: number
  pageCount: number
  basePath: string
}

const pageLinkClasses =
  'flex min-h-11 items-center gap-1 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted'

const pageDisabledClasses =
  'flex min-h-11 items-center gap-1 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-muted-foreground opacity-50'

export function PaginationNav({ page, pageCount, basePath }: PaginationNavProps) {
  if (pageCount <= 1) return null

  return (
    <nav aria-label="Paginação" className="flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={`${basePath}?page=${page - 1}`} className={pageLinkClasses}>
          <ChevronLeft aria-hidden className="size-4" /> Anterior
        </Link>
      ) : (
        <span aria-disabled="true" className={pageDisabledClasses}>
          <ChevronLeft aria-hidden className="size-4" /> Anterior
        </span>
      )}

      <p className="text-sm font-medium text-muted-foreground">
        Página {page} de {pageCount}
      </p>

      {page < pageCount ? (
        <Link href={`${basePath}?page=${page + 1}`} className={pageLinkClasses}>
          Próxima <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span aria-disabled="true" className={pageDisabledClasses}>
          Próxima <ChevronRight aria-hidden className="size-4" />
        </span>
      )}
    </nav>
  )
}

export function parsePage(value: string | undefined): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1
}
