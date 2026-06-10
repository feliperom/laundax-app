import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import * as path from 'path'

dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

async function check() {
  const { data, error } = await supabase.from('profiles').select('*').limit(1)
  console.log('profiles:', data, error)
  const { data: d2, error: e2 } = await supabase.from('customers').select('*').limit(1)
  console.log('customers:', d2, e2)
  const { data: d3, error: e3 } = await supabase.from('packages').select('*').limit(1)
  console.log('packages:', d3, e3)
}
check()
