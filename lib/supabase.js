// lib/supabase.js
import { createClient } from '@supabase/supabase-js';

// Client for browser (uses anon key with RLS)
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Admin client for server-side operations (bypasses RLS)
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Helper to get Supabase client with Auth0 user context
export async function getSupabaseWithAuth(auth0Id) {
  // Set the Auth0 ID in the connection for RLS policies
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // This allows RLS policies to access the current user's Auth0 ID
  await client.rpc('set_config', {
    setting: 'app.current_user_auth0_id',
    value: auth0Id
  });

  return client;
}