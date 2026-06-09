import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'

/**
 * Fetches the current user and their profile.
 * Uses React's cache() to deduplicate calls within the same request —
 * layout and page can both call this without double-fetching.
 */
export const getProfile = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, franchise_id')
    .eq('id', user.id)
    .single()

  return { user, profile }
})
