import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/supabase/cached-user'
import { Sidebar } from '@/components/layout/Sidebar'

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

  return (
    <div className="flex min-h-screen bg-[#050914]">
      <Sidebar role={role} userEmail={user.email ?? ''} fullName={fullName} />
      <main className="flex-1 flex flex-col min-h-screen overflow-y-auto">
        <div className="flex-1 p-6 lg:p-8">{children}</div>
      </main>
    </div>
  )
}
