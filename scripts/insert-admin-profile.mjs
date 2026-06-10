import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function run() {
  const { data: users, error: userError } = await supabase.auth.admin.listUsers()
  if (userError) {
    console.error('Error:', userError)
    return
  }

  const adminUser = users.users.find(u => u.email === 'admin@laundax.com.br')
  if (!adminUser) {
    console.error('Admin user not found')
    return
  }

  const { data: existingProfile } = await supabase.from('profiles').select('*').eq('id', adminUser.id).single()

  if (!existingProfile) {
    const { error } = await supabase.from('profiles').insert({
      id: adminUser.id,
      full_name: 'Admin Master',
      role: 'admin_master'
    })
    
    if (error) {
      console.error('Error inserting profile:', error)
    } else {
      console.log('Successfully inserted profile for admin@laundax.com.br with role admin_master')
    }
  } else {
    console.log('Profile already exists, updating...')
    await supabase.from('profiles').update({ role: 'admin_master' }).eq('id', adminUser.id)
    console.log('Updated existing profile to admin_master')
  }
}

run()
