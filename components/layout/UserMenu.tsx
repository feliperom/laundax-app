'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface UserMenuProps {
  fullName: string
  email: string
}

const supabase = createClient()

export function UserMenu({ fullName, email }: UserMenuProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const router = useRouter()

  const initials = fullName
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0] ?? '')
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
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback className="bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{fullName}</p>
        <p className="text-xs text-slate-500 truncate">{email}</p>
      </div>
      <button
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="text-slate-500 hover:text-slate-200 transition-colors disabled:opacity-50 flex-shrink-0"
        aria-label="Sair da conta"
      >
        {isLoggingOut ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <LogOut size={16} />
        )}
      </button>
    </div>
  )
}
