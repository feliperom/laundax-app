import { SidebarNav } from './SidebarNav'
import { UserMenu } from './UserMenu'

interface SidebarProps {
  role: 'admin_master' | 'franchisee'
  userEmail: string
  fullName: string
}

export function Sidebar({ role, userEmail, fullName }: SidebarProps) {
  return (
    <aside className="w-64 flex-shrink-0 flex flex-col border-r border-white/5 bg-white/[0.02] backdrop-blur-sm">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5">
        <span className="text-2xl">🧺</span>
        <div className="flex items-center gap-2">
          <span className="text-white font-bold text-lg tracking-tight">Laundax</span>
          {role === 'admin_master' && (
            <span className="text-xs bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded-full font-medium">
              Master
            </span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4">
        <SidebarNav role={role} />
      </div>

      {/* User */}
      <div className="border-t border-white/5 p-4">
        <UserMenu fullName={fullName} email={userEmail} />
      </div>
    </aside>
  )
}
