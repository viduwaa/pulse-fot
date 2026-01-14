import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/types/database'

// Admin client with service role key - NEVER expose to browser
// Use only in server-side code (API routes, server actions)
export const supabaseAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)
