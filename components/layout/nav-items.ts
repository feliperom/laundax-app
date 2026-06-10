import {
  Building2,
  ClipboardList,
  LayoutGrid,
  Package,
  Users,
  type LucideIcon,
} from 'lucide-react'

export type UserRole = 'admin_master' | 'franchisee'

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

const franchiseeNav: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { href: '/dashboard/customers', label: 'Clientes', icon: Users },
  { href: '/dashboard/rols', label: 'Lançar Rol', icon: ClipboardList },
]

const adminNav: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { href: '/dashboard/franchises', label: 'Franquias', icon: Building2 },
  { href: '/dashboard/packages', label: 'Pacotes', icon: Package },
  { href: '/dashboard/users', label: 'Usuários', icon: Users },
]

export function navItemsForRole(role: UserRole): NavItem[] {
  return role === 'admin_master' ? adminNav : franchiseeNav
}

export function isNavItemActive(href: string, pathname: string): boolean {
  return href === '/dashboard'
    ? pathname === '/dashboard'
    : pathname.startsWith(href)
}
