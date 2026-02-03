import { supabase } from '../supabase';

export interface NotificationPreferences {
    user_id: string;
    email_enabled: boolean;
    in_app_enabled: boolean;
    marketing_emails: boolean;
    security_emails: boolean;
    billing_emails: boolean;
    product_updates: boolean;
}

export const PreferenceService = {
    /**
     * Get user notification preferences
     * Creates default preferences if they don't exist
     */
    async getPreferences(): Promise<NotificationPreferences | null> {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return null;

            // Use the RPC function to get or create defaults
            const { data, error } = await supabase.rpc('get_user_preferences', {
                p_user_id: user.id
            });

            if (error) throw error;
            return data as NotificationPreferences;
        } catch (error) {
            console.error('Error fetching preferences:', error);
            return null;
        }
    },

    /**
     * Update notification preferences
     */
    async updatePreferences(updates: Partial<NotificationPreferences>): Promise<boolean> {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No user logged in');

            const { error } = await supabase
                .from('notification_preferences')
                .update(updates)
                .eq('user_id', user.id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error updating preferences:', error);
            return false;
        }
    }
};
