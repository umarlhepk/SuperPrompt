// This is a temporary mock implementation until Supabase is properly set up

// Define a type for the auth state change callback
type AuthStateChangeCallback = (event: string, session: any) => void;

// Mock Supabase client with stub methods
export const supabase = {
  auth: {
    getSession: async () => {
      console.log('Mock Supabase: getSession() called');
      return { data: { session: null }, error: null };
    },
    signInWithIdToken: async () => {
      console.log('Mock Supabase: signInWithIdToken() called');
      return { data: null, error: null };
    },
    signInWithOAuth: async () => {
      console.log('Mock Supabase: signInWithOAuth() called');
      return { data: null, error: null };
    },
    signInWithPassword: async () => {
      console.log('Mock Supabase: signInWithPassword() called');
      return { data: null, error: null };
    },
    signOut: async () => {
      console.log('Mock Supabase: signOut() called');
      return { error: null };
    },
    onAuthStateChange: (callback: AuthStateChangeCallback) => {
      console.log('Mock Supabase: onAuthStateChange() called');
      // Call the callback immediately with a null session
      setTimeout(() => {
        callback('INITIAL', null);
      }, 0);
      
      // Return the data structure expected by AuthProvider
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              console.log('Mock Supabase: unsubscribe from auth state called');
            }
          }
        }
      };
    }
  }
};

/**
 * Get the current user session
 */
export async function getSession() {
  console.log('Mock getSession called');
  return { data: null, error: null };
}

/**
 * Check if a user is authenticated
 */
export async function isAuthenticated() {
  console.log('Mock isAuthenticated called');
  return false;
} 