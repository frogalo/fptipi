import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY: string | undefined =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL && SUPABASE_KEY && SUPABASE_URL.startsWith('http')
);

// Atrapa tylko po to, by createClient nie rzucił błędu przy braku konfiguracji.
// Gdy isSupabaseConfigured === false, żadne zapytanie nie jest wysyłane.
export const supabase = createClient(
  SUPABASE_URL || 'https://offline-placeholder.supabase.co',
  SUPABASE_KEY || 'offline-placeholder-anon-key'
);
