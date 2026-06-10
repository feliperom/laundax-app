import { WashingMachine } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { UserRole } from './nav-items'

interface BrandProps {
  role: UserRole
  className?: string
}

export function Brand({ role, className }: BrandProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <WashingMachine aria-hidden className="size-5" />
      </span>
      <span className="text-lg font-extrabold tracking-tight text-foreground">
        Laundax
      </span>
      {role === 'admin_master' && (
        <span className="rounded-full bg-indigo-500 px-2 py-0.5 text-xs font-semibold text-white shadow-sm">
          Master
        </span>
      )}
    </div>
  )
}
