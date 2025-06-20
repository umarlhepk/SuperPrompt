import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { DatabaseUser, GoogleUserInfo } from './types';

/**
 * Database Manager for Supabase operations
 * Handles user creation, updates, and retrieval
 */
export class DatabaseManager {
  private static client: SupabaseClient | null = null;

  /**
   * Initialize Supabase client
   */
  static initialize(): SupabaseClient {
    if (this.client) {
      return this.client;
    }

    // Use the hardcoded values since environment variables don't work in Chrome extensions
    const supabaseUrl = 'https://viewbqiflcsrjltctnpa.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZpZXdicWlmbGNzcmpsdGN0bnBhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzgyMzMzNDEsImV4cCI6MjA1MzgwOTM0MX0.DLtm25zD0GLFq_bFZCRzBs4xGGfbJ_9cYWprpI6xdyU';

    console.log('🗄️ Initializing Supabase client:', {
      url: supabaseUrl,
      hasKey: !!supabaseKey
    });

    this.client = createClient(supabaseUrl, supabaseKey);
    console.log('✅ Supabase client initialized');
    return this.client;
  }

  /**
   * Get Supabase client instance
   */
  static getClient(): SupabaseClient {
    if (!this.client) {
      return this.initialize();
    }
    return this.client;
  }

  /**
   * Generate unique customer ID
   */
  private static generateCustomerId(googleId: string): string {
    const timestamp = Date.now();
    return `cust_${googleId}_${timestamp}`;
  }

  /**
   * Create or update user in database
   */
  static async upsertUser(googleUserInfo: GoogleUserInfo): Promise<{
    user: DatabaseUser;
    isNewUser: boolean;
  }> {
    try {
      const client = this.getClient();
      
      console.log('💾 Upserting user to database:', { email: googleUserInfo.email });

      // Check if user already exists
      const { data: existingUser, error: fetchError } = await client
        .from('users')
        .select('*')
        .eq('google_id', googleUserInfo.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        // PGRST116 is "not found" error, which is expected for new users
        throw fetchError;
      }

      const now = new Date().toISOString();

      if (existingUser) {
        // Update existing user
        console.log('🔄 Updating existing user');
        const { data: updatedUser, error: updateError } = await client
          .from('users')
          .update({
            email: googleUserInfo.email,
            full_name: googleUserInfo.name,
            avatar_url: googleUserInfo.picture,
            updated_at: now
          })
          .eq('id', existingUser.id)
          .select()
          .single();

        if (updateError) {
          throw updateError;
        }

        return {
          user: updatedUser as DatabaseUser,
          isNewUser: false
        };
      } else {
        // Create new user
        console.log('✨ Creating new user');
        const customerId = this.generateCustomerId(googleUserInfo.id);
        
        const { data: newUser, error: insertError } = await client
          .from('users')
          .insert({
            customer_id: customerId,
            email: googleUserInfo.email,
            full_name: googleUserInfo.name,
            avatar_url: googleUserInfo.picture,
            google_id: googleUserInfo.id,
            created_at: now,
            updated_at: now
          })
          .select()
          .single();

        if (insertError) {
          throw insertError;
        }

        console.log('✅ New user created with customer_id:', customerId);
        return {
          user: newUser as DatabaseUser,
          isNewUser: true
        };
      }
    } catch (error) {
      console.error('❌ Database upsert failed:', error);
      throw new Error(`Failed to save user to database: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get user by Google ID
   */
  static async getUserByGoogleId(googleId: string): Promise<DatabaseUser | null> {
    try {
      const client = this.getClient();
      
      const { data: user, error } = await client
        .from('users')
        .select('*')
        .eq('google_id', googleId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // User not found
          return null;
        }
        throw error;
      }

      return user as DatabaseUser;
    } catch (error) {
      console.error('❌ Failed to fetch user:', error);
      return null;
    }
  }

  /**
   * Get user by email
   */
  static async getUserByEmail(email: string): Promise<DatabaseUser | null> {
    try {
      const client = this.getClient();
      
      const { data: user, error } = await client
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // User not found
          return null;
        }
        throw error;
      }

      return user as DatabaseUser;
    } catch (error) {
      console.error('❌ Failed to fetch user by email:', error);
      return null;
    }
  }

  /**
   * Test database connection
   */
  static async testConnection(): Promise<boolean> {
    try {
      const client = this.getClient();
      
      const { error } = await client
        .from('users')
        .select('count', { count: 'exact', head: true });

      if (error) {
        console.error('❌ Database connection test failed:', error);
        return false;
      }

      console.log('✅ Database connection successful');
      return true;
    } catch (error) {
      console.error('❌ Database connection test failed:', error);
      return false;
    }
  }
} 