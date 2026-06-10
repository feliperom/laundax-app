import { Brand } from './Brand'
import { UserMenu } from './UserMenu'
import type { UserRole } from './nav-items'

interface MobileHeaderProps {
  role: UserRole
  userEmail: string
  fullName: string
}

export function MobileHeader({ role, userEmail, fullName }: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 pt-[env(safe-area-inset-top)] backdrop-blur-lg lg:hidden">
      <div className="flex min-h-14 items-center justify-between gap-3 px-4">
        <Brand role={role} />
        <UserMenu fullName={fullName} email={userEmail} compact />
      </div>
    </header>
  )
}
