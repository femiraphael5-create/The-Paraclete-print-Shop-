import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://nlvztktthgibrpdygzgz.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sdnp0a3R0aGdpYnJwZHlnemd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2MDEwOTcsImV4cCI6MjExMTE3NzA5N30.0HlIOAKb0W0ov-mqw2z_-TSDrTd4-sV58MAUHsEgDpk';

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
// Normalize URL in case a /rest/v1/ endpoint URL or trailing slash was provided
export const supabaseProjectUrl = rawSupabaseUrl
  .replace(/\/rest\/v1\/?$/i, '')
  .replace(/\/+$/, '');

const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY).trim();

export const isSupabaseConfigured = Boolean(
  supabaseProjectUrl &&
  supabaseAnonKey &&
  supabaseProjectUrl.startsWith('https://') &&
  !supabaseProjectUrl.includes('your-supabase') &&
  !supabaseProjectUrl.includes('your-project-ref')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseProjectUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
