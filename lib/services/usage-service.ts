import { supabase } from '../supabase';
import { StorageManager } from '../storage';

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
      
      const today = new Date().toISOString().split('T')[0];
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

      // Get today's usage
      const { data: todayLogs } = await supabase
        .from('usage_logs')
        .select('tokens_used')
        .eq('user_id', userId)
        .gte('created_at', today);

      // Get this month's usage
      const { data: monthUsage } = await supabase
        .from('prompt_usage')
        .select('used')
        .eq('user_id', userId)
        .eq('cycle_start', monthStart)
        .single();

      // Get user's plan
      const { data: subscription } = await supabase
        .from('subscriptions')
        .select('plan_name')
        .eq('user_id', userId)
        .single();

      const planName = subscription?.plan_name || 'Trial';

      // Get plan limit
      const { data: plan } = await supabase
        .from('plans')
        .select('prompt_limit')
        .eq('name', planName)
        .single();

      const totalQuota = plan?.prompt_limit || 50;
      const promptsUsedThisMonth = monthUsage?.used || 0;
      const remainingQuota = Math.max(0, totalQuota - promptsUsedThisMonth);
      const percentUsed = (promptsUsedThisMonth / totalQuota) * 100;

      const tokensUsedToday = todayLogs?.reduce((sum, log) => sum + (log.tokens_used || 0), 0) || 0;

      // Get monthly tokens
      const { data: monthLogs } = await supabase
        .from('usage_logs')
        .select('tokens_used')
        .eq('user_id', userId)
        .gte('created_at', monthStart);

      const tokensUsedThisMonth = monthLogs?.reduce((sum, log) => sum + (log.tokens_used || 0), 0) || 0;

      // Get last used timestamp
      const { data: lastLog } = await supabase
        .from('usage_logs')
        .select('created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      return {
        promptsUsedToday: todayLogs?.length || 0,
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
      throw error;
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



