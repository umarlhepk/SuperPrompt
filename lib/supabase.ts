import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Use Vite-imported env vars (replaced at build time)
const supabaseUrl =
  (import.meta.env.PLASMO_PUBLIC_SUPABASE_URL as string | undefined) ||
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
  'https://YOUR_SUPABASE_URL_HERE';

const supabaseAnonKey =
  (import.meta.env.PLASMO_PUBLIC_SUPABASE_ANON_KEY as string | undefined) ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  'YOUR_SUPABASE_ANON_KEY_HERE';

if (!supabaseUrl || !supabaseAnonKey) {
  // Fail fast so dev knows to configure env vars
  // eslint-disable-next-line no-console
  console.error('❌ Supabase environment variables missing. Please set PLASMO_PUBLIC_SUPABASE_URL and PLASMO_PUBLIC_SUPABASE_ANON_KEY');
  throw new Error('Supabase credentials missing');
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Disable built-in localStorage persistence (not available in Chrome service worker)
    persistSession: false,
    autoRefreshToken: true,
    detectSessionInUrl: true
  },
  // Global options for resilience
  global: {
    headers: {
      'x-client-info': 'supabase-chrome-extension'
    }
  }
});

// Minimal user payload we care about from Supabase
export interface SupabaseAuthUser {
  id: string;
  email: string | null;
  aud?: string;
  role?: string;
  created_at?: string;
}

// Customer row as defined in @Auth_document spec
export interface CustomerRecord {
  id: string; // UUID primary key
  supabase_user_id: string; // FK to auth.users.id
  customer_id: string; // UUID business identifier
  email: string;
  created_at: string;
}

// Utility to upsert customer record on first sign-in – called from background script
export async function ensureCustomerRecord(user: SupabaseAuthUser): Promise<CustomerRecord> {
  if (!user || !user.id) throw new Error('Invalid Supabase user object');

  // Try fetch existing
  const { data: existing, error: fetchErr } = await supabase
    .from('customers')
    .select('*')
    .eq('supabase_user_id', user.id)
    .single();

  if (fetchErr && fetchErr.code !== 'PGRST116') {
    throw fetchErr;
  }

  if (existing) return existing;

  // Insert new
  const { data: inserted, error: insertErr } = await supabase
    .from('customers')
    .insert({
      customer_id: crypto.randomUUID(),
      supabase_user_id: user.id,
      email: user.email ?? ''
    })
    .select()
    .single();

  if (insertErr || !inserted) {
    throw insertErr || new Error('Failed to insert customer');
  }

  return inserted;
}

export interface UserData {
  id: string;
  email: string;
  name: string;
  picture?: string;
  given_name?: string;
  family_name?: string;
}

export interface DatabaseUser {
  id: string;
  customer_id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  google_id: string;
  created_at: string;
  updated_at: string;
}

export class UserService {
  static async upsertUser(userData: UserData): Promise<{ user: DatabaseUser; isNewUser: boolean }> {
    try {
      // Generate unique customer_id: cust_googleid_timestamp
      const timestamp = Date.now();
      const customerId = `cust_${userData.id}_${timestamp}`;
      
      // Check if user already exists
      const { data: existingUser, error: selectError } = await supabase
        .from('users')
        .select('*')
        .eq('google_id', userData.id)
        .single();

      if (selectError && selectError.code !== 'PGRST116') {
        console.error('Error checking existing user:', JSON.stringify(selectError, null, 2));
        throw selectError;
      }

      if (existingUser) {
        // Update existing user
        const { data: updatedUser, error: updateError } = await supabase
          .from('users')
          .update({
            email: userData.email,
            full_name: userData.name,
            avatar_url: userData.picture,
            updated_at: new Date().toISOString(),
          })
          .eq('google_id', userData.id)
          .select()
          .single();

        if (updateError) {
          console.error('Error updating user:', JSON.stringify(updateError, null, 2));
          throw updateError;
        }

        return { user: updatedUser, isNewUser: false };
      } else {
        // Create new user
        const { data: newUser, error: insertError } = await supabase
          .from('users')
          .insert({
            customer_id: customerId,
            email: userData.email,
            full_name: userData.name,
            avatar_url: userData.picture,
            google_id: userData.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (insertError) {
          console.error('Error creating user:', JSON.stringify(insertError, null, 2));
          throw insertError;
        }

        return { user: newUser, isNewUser: true };
      }
    } catch (error) {
      console.error('UserService.upsertUser error:', JSON.stringify(error, null, 2));
      throw error;
    }
  }

  static async getUserByGoogleId(googleId: string): Promise<DatabaseUser | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('google_id', googleId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching user:', error);
        throw error;
      }

      return data || null;
    } catch (error) {
      console.error('UserService.getUserByGoogleId error:', error);
      throw error;
    }
  }
} 