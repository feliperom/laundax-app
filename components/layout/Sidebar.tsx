import { Brand } from './Brand'
import { SidebarNav } from './SidebarNav'
import { UserMenu } from './UserMenu'
import type { UserRole } from './nav-items'

interface SidebarProps {
  role: UserRole
  userEmail: string
  fullName: string
}

export function Sidebar({ role, userEmail, fullName }: SidebarProps) {
  return (
    <aside className="sticky top-0 z-10 hidden h-dvh w-64 flex-shrink-0 flex-col border-r border-border bg-card/80 shadow-sm backdrop-blur-xl lg:flex">
      <div className="border-b border-border px-5 py-5">
        <Brand role={role} />
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <SidebarNav role={role} />
      </div>

      <div className="border-t border-border p-4">
        <UserMenu fullName={fullName} email={userEmail} />
      </div>
    </aside>
  )
}
