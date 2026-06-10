'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LoaderCircle, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface UserMenuProps {
  fullName: string
  email: string
  compact?: boolean
}

const supabase = createClient()

export function UserMenu({ fullName, email, compact = false }: UserMenuProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const router = useRouter()

  const initials = fullName
    .split(' ')
    .slice(0, 2)
    .map((name) => name[0] ?? '')
    .join('')
    .toUpperCase()

  async function handleLogout() {
    setIsLoggingOut(true)
    try {
      await supabase.auth.signOut()
      router.push('/login')
    } catch {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Link
        href="/dashboard/profile"
        aria-label={compact ? `Perfil de ${fullName}` : undefined}
        className={cn(
          'group flex min-w-0 flex-1 items-center gap-3 rounded-lg transition-colors hover:bg-muted',
          compact ? 'min-h-11 min-w-11 justify-center' : 'p-2'
        )}
      >
        <Avatar className="h-9 w-9 flex-shrink-0 ring-primary/20 transition-all group-hover:ring-2">
          <AvatarFallback className="bg-indigo-100 text-xs font-bold text-indigo-700">
            {initials}
          </AvatarFallback>
        </Avatar>
        {!compact && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
              {fullName}
            </p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        )}
      </Link>
      <button
        onClick={handleLogout}
        disabled={isLoggingOut}
        aria-label="Sair da conta"
        className="flex min-h-11 min-w-11 flex-shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
      >
        {isLoggingOut ? (
          <LoaderCircle aria-hidden className="size-5 animate-spin" />
        ) : (
          <LogOut aria-hidden className="size-5" />
        )}
      </button>
    </div>
  )
}
