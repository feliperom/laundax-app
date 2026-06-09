import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/Sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, franchise_id')
    .eq('id', user.id)
    .single()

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
