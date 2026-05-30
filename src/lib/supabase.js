import { createClient } from '@supabase/supabase-js'
import { auth } from './firebase'

// El callback accessToken hace que CADA request a Supabase viaje con el
// ID token de Firebase vigente. RLS lee academy_id/role de ese token.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  {
    accessToken: async () => {
      const user = auth.currentUser
      return user ? await user.getIdToken() : null
    },
  },
)
