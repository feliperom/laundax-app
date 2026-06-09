'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Package,
  ClipboardList,
  UserCog,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
}

const franchiseeNav: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/customers', label: 'Clientes', icon: Users },
  { href: '/dashboard/rols', label: 'Lançar Rol', icon: ClipboardList },
]

const adminNav: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/franchises', label: 'Franquias', icon: Users },
  { href: '/dashboard/packages', label: 'Pacotes', icon: Package },
  { href: '/dashboard/users', label: 'Usuários', icon: UserCog },
]

interface SidebarNavProps {
  role: 'admin_master' | 'franchisee'
}

export function SidebarNav({ role }: SidebarNavProps) {
  const pathname = usePathname()
  const items = role === 'admin_master' ? adminNav : franchiseeNav

  return (
    <nav aria-label="Menu principal">
      <ul className="space-y-1 px-3">
        {items.map((item) => {
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href)

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-indigo-500/15 text-indigo-300 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon size={18} className="flex-shrink-0" />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
