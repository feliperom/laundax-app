import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function run() {
  const { data: users, error: userError } = await supabase.auth.admin.listUsers()
  if (userError) {
    console.error('Error:', userError)
    return
  }

  console.log("All users:")
  for (const u of users.users) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', u.id).single()
    console.log(u.email, profile?.role)
  }
}

run()
