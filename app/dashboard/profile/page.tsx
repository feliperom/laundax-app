import { getProfile } from '@/lib/supabase/cached-user'
import { redirect } from 'next/navigation'
import { ProfileNameForm, ProfilePasswordForm } from '@/components/profile/profile-forms'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { UserIcon, KeyIcon } from '@heroicons/react/24/solid'
import { Badge } from '@/components/ui/badge'

export const metadata = {
  title: 'Meu Perfil',
}

export default async function ProfilePage() {
  const data = await getProfile()
  if (!data) redirect('/login')

  const { profile, user } = data

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Meu Perfil</h1>
        <p className="text-slate-500 mt-1 text-base">Gerencie suas informações pessoais e segurança.</p>
      </div>

      <div className="flex items-center gap-3 mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl uppercase">
          {profile?.full_name?.charAt(0) || user.email?.charAt(0)}
        </div>
        <div>
          <p className="font-bold text-foreground">{user.email}</p>
          <div className="flex gap-2 mt-1">
            <Badge variant="secondary" className="text-xs uppercase bg-slate-200 text-slate-700">
              {profile?.role === 'admin_master' ? 'Administrador' : 'Franqueado'}
            </Badge>
          </div>
        </div>
      </div>

      <Card className="bg-card shadow-sm border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <UserIcon className="h-5 w-5 text-primary" /> Informações Pessoais
          </CardTitle>
          <CardDescription>
            Como você gostaria de ser chamado no sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileNameForm currentName={profile?.full_name || ''} />
        </CardContent>
      </Card>

      <Card className="bg-card shadow-sm border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <KeyIcon className="h-5 w-5 text-primary" /> Segurança
          </CardTitle>
          <CardDescription>
            Atualize sua senha de acesso.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfilePasswordForm />
        </CardContent>
      </Card>
    </div>
  )
}
