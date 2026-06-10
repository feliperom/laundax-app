import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'
import { Sidebar } from '@/components/layout/Sidebar'
import { MobileHeader } from '@/components/layout/MobileHeader'
import { BottomNav } from '@/components/layout/BottomNav'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const data = await getProfile()

  if (!data) {
    redirect('/login')
  }

  const { user, profile } = data
  const role = profile?.role ?? 'franchisee'
  const fullName = profile?.full_name ?? user.email ?? 'Usuário'
  const userEmail = user.email ?? ''

  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      <Sidebar role={role} userEmail={userEmail} fullName={fullName} />
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <MobileHeader role={role} userEmail={userEmail} fullName={fullName} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
          {children}
        </main>
        <BottomNav role={role} />
      </div>
    </div>
  )
}
