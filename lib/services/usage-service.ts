import { supabase } from '../supabase';
import { StorageManager } from '../storage';
import { NotificationSender } from './notification-sender';

/**
 * Usage Service
 * 
 * Provides methods to fetch and display user usage data
 * for the dashboard view
 */

export interface UsageStats {
  promptsUsedToday: number;
  promptsUsedThisMonth: number;
  remainingQuota: number;
  totalQuota: number;
  percentUsed: number;
  tokensUsedToday: number;
  tokensUsedThisMonth: number;
  lastUsed?: Date;
}

export interface UsageHistory {
  id: string;
  timestamp: Date;
  tokensUsed: number;
  model: string;
  provider: string;
  metadata?: Record<string, any>;
}

export interface DailyUsage {
  date: string; // YYYY-MM-DD
  prompts: number;
  tokens: number;
}

export class UsageService {
  /**
   * Get current user ID from auth
   */
  private static async getCurrentUserId(): Promise<string> {
    const { data: { user } } = await supabase.auth.getUser();
    if (user?.id) {
      return user.id;
    }

    const session = await StorageManager.getAuthSession();
    if (!session || !session.user) {
      throw new Error('User not authenticated');
    }

    return session.user.google_id;
  }

  /**
   * Get comprehensive usage statistics
   */
  static async getUsageStats(): Promise<UsageStats> {
    try {
      const userId = await this.getCurrentUserId();

      // Get today's start in ISO format
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      // Get month start - use first day of current month
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

      console.log('📊 Fetching usage stats for user:', userId);
      console.log('   Today start:', todayStart.toISOString());
      console.log('   Month start:', monthStart.toISOString());

      // Get today's usage from usage_logs
      const { data: todayLogs, error: todayError } = await supabase
        .from('usage_logs')
        .select('tokens_used')
        .eq('user_id', userId)
        .gte('created_at', todayStart.toISOString());

      if (todayError) console.error('Today logs error:', todayError);

      // Get this month's usage from prompt_usage table
      // Use gte/lte to handle timezone issues
      const { data: monthUsageData, error: monthError } = await supabase
        .from('prompt_usage')
        .select('used, cycle_start')
        .eq('user_id', userId)
        .gte('cycle_start', monthStart.toISOString().split('T')[0])
        .order('cycle_start', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (monthError) console.error('Month usage error:', monthError);
      console.log('   Month usage data:', monthUsageData);

      // Get user's plan
      const { data: subscription } = await supabase
        .from('subscriptions')
        .select('plan_name')
        .eq('user_id', userId)
        .maybeSingle();

      const planName = subscription?.plan_name || 'Free';

      // Get user email for notifications
      const { data: userData } = await supabase.auth.getUser();
      const usersEmail = userData.user?.email;

      // Get plan limit
      const { data: plan } = await supabase
        .from('plans')
        .select('prompt_limit')
        .eq('name', planName)
        .maybeSingle();

      const totalQuota = plan?.prompt_limit || 50;
      const promptsUsedThisMonth = monthUsageData?.used || 0;
      const remainingQuota = Math.max(0, totalQuota - promptsUsedThisMonth);
      const percentUsed = totalQuota > 0 ? (promptsUsedThisMonth / totalQuota) * 100 : 0;

      const tokensUsedToday = todayLogs?.reduce((sum, log) => sum + (log.tokens_used || 0), 0) || 0;
      const promptsUsedToday = todayLogs?.length || 0;

      // Get monthly tokens
      const { data: monthLogs } = await supabase
        .from('usage_logs')
        .select('tokens_used')
        .eq('user_id', userId)
        .gte('created_at', monthStart.toISOString());

      const tokensUsedThisMonth = monthLogs?.reduce((sum, log) => sum + (log.tokens_used || 0), 0) || 0;

      // Get last used timestamp
      const { data: lastLog } = await supabase
        .from('usage_logs')
        .select('created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      console.log('📊 Usage stats result:', {
        promptsUsedToday,
        promptsUsedThisMonth,
        remainingQuota,
        totalQuota,
        percentUsed
      });

      // TRIGGER: Quota Warning Notifications (with local debounce)
      // Check if we should send a warning
      if (userId && usersEmail) {
        // Define levels we care about
        const level = percentUsed >= 100 ? 100 : (percentUsed >= 95 ? 95 : (percentUsed >= 80 ? 80 : 0));

        if (level > 0) {
          try {
            // Check storage to see if we already sent this level's warning for this month
            // Key format: quota_warn_{userId}_{month_start_iso}_{level}
            const monthKey = monthStart.toISOString().split('T')[0];
            const warningKey = `quota_warn_${userId}_${monthKey}_${level}`;
            const alreadySent = await StorageManager.get(warningKey);

            if (!alreadySent) {
              console.log(`⚠️ Triggering ${level}% quota warning notification for ${userId}`);

              // Send the notification via our new router
              const result = await NotificationSender.quotaWarning(
                userId,
                usersEmail,
                percentUsed,
                planName,
                remainingQuota
              );

              if (result.success) {
                // Mark as sent in storage
                await StorageManager.set(warningKey, true);
                console.log(`✅ Quota warning sent and marked in storage: ${warningKey}`);
              }
            } else {
              console.log(`ℹ️ Quota warning for ${level}% already sent this month`);
            }
          } catch (triggerError) {
            console.error('❌ Failed to trigger quota warning:', triggerError);
          }
        }
      }

      return {
        promptsUsedToday,
        promptsUsedThisMonth,
        remainingQuota,
        totalQuota,
        percentUsed,
        tokensUsedToday,
        tokensUsedThisMonth,
        lastUsed: lastLog ? new Date(lastLog.created_at) : undefined,
      };
    } catch (error) {
      console.error('Failed to fetch usage stats:', error);
      // Return defaults instead of throwing
      return {
        promptsUsedToday: 0,
        promptsUsedThisMonth: 0,
        remainingQuota: 50,
        totalQuota: 50,
        percentUsed: 0,
        tokensUsedToday: 0,
        tokensUsedThisMonth: 0,
      };
    }
  }

  /**
   * Get usage history (last N entries)
   */
  static async getUsageHistory(limit: number = 10): Promise<UsageHistory[]> {
    try {
      const userId = await this.getCurrentUserId();

      const { data, error } = await supabase
        .from('usage_logs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching usage history:', error);
        throw error;
      }

      return (data || []).map(log => ({
        id: log.id,
        timestamp: new Date(log.created_at),
        tokensUsed: log.tokens_used || 0,
        model: log.model || 'unknown',
        provider: log.provider || 'unknown',
        metadata: log.metadata,
      }));
    } catch (error) {
      console.error('Failed to fetch usage history:', error);
      throw error;
    }
  }

  /**
   * Get daily usage for the last N days (for charts)
   */
  static async getDailyUsage(days: number = 7): Promise<DailyUsage[]> {
    try {
      const userId = await this.getCurrentUserId();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const { data, error } = await supabase
        .from('usage_logs')
        .select('created_at, tokens_used')
        .eq('user_id', userId)
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching daily usage:', error);
        throw error;
      }

      // Group by date
      const usageByDate: Record<string, { prompts: number; tokens: number }> = {};

      for (const log of data || []) {
        const date = log.created_at.split('T')[0];
        if (!usageByDate[date]) {
          usageByDate[date] = { prompts: 0, tokens: 0 };
        }
        usageByDate[date].prompts += 1;
        usageByDate[date].tokens += log.tokens_used || 0;
      }

      // Convert to array and fill missing dates
      const result: DailyUsage[] = [];
      for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (days - 1 - i));
        const dateStr = date.toISOString().split('T')[0];

        result.push({
          date: dateStr,
          prompts: usageByDate[dateStr]?.prompts || 0,
          tokens: usageByDate[dateStr]?.tokens || 0,
        });
      }

      return result;
    } catch (error) {
      console.error('Failed to fetch daily usage:', error);
      throw error;
    }
  }

  /**
   * Get usage breakdown by model/provider
   */
  static async getUsageBreakdown(): Promise<{ model: string; provider: string; count: number; tokens: number }[]> {
    try {
      const userId = await this.getCurrentUserId();
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

      const { data, error } = await supabase
        .from('usage_logs')
        .select('model, provider, tokens_used')
        .eq('user_id', userId)
        .gte('created_at', monthStart);

      if (error) {
        console.error('Error fetching usage breakdown:', error);
        throw error;
      }

      // Group by model + provider
      const breakdown: Record<string, { count: number; tokens: number; provider: string }> = {};

      for (const log of data || []) {
        const key = log.model || 'unknown';
        if (!breakdown[key]) {
          breakdown[key] = { count: 0, tokens: 0, provider: log.provider || 'unknown' };
        }
        breakdown[key].count += 1;
        breakdown[key].tokens += log.tokens_used || 0;
      }

      return Object.entries(breakdown).map(([model, stats]) => ({
        model,
        provider: stats.provider,
        count: stats.count,
        tokens: stats.tokens,
      }));
    } catch (error) {
      console.error('Failed to fetch usage breakdown:', error);
      throw error;
    }
  }

  /**
   * Format relative time (e.g., "5 minutes ago")
   */
  static formatRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  }

  /**
   * Format token count (e.g., "1.2K", "1.5M")
   */
  static formatTokenCount(tokens: number): string {
    if (tokens < 1000) return tokens.toString();
    if (tokens < 1000000) return `${(tokens / 1000).toFixed(1)}K`;
    return `${(tokens / 1000000).toFixed(1)}M`;
  }
}



