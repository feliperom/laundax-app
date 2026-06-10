'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { isNavItemActive, navItemsForRole, type UserRole } from './nav-items'

interface SidebarNavProps {
  role: UserRole
}

export function SidebarNav({ role }: SidebarNavProps) {
  const pathname = usePathname()

  return (
    <nav aria-label="Menu principal">
      <ul className="space-y-1 px-3">
        {navItemsForRole(role).map((item) => {
          const isActive = isNavItemActive(item.href, pathname)

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-primary/10 text-primary shadow-sm ring-1 ring-primary/10'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <item.icon
                  aria-hidden
                  className="size-5 shrink-0"
                  strokeWidth={isActive ? 2.5 : 2}
                />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
