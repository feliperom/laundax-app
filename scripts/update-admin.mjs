import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

async function run() {
  const { data: users, error: userError } = await supabase.auth.admin.listUsers()
  if (userError) {
    console.error('Error fetching users:', userError)
    return
  }

  const adminUser = users.users.find(u => u.email === 'admin@laundax.com.br')
  if (!adminUser) {
    console.error('Admin user not found')
    return
  }

  const { data, error } = await supabase.from('profiles').update({ role: 'admin_master' }).eq('id', adminUser.id)
  
  if (error) {
    console.error('Error updating profile:', error)
  } else {
    console.log('Successfully updated admin@laundax.com.br to admin_master')
  }
}

run()
