/**
 * Notification Edge Functions Client
 * Connects to Supabase Edge Functions for server-side notification operations
 */

import { supabase } from '../supabase';

export interface CreateNotificationRequest {
  userId?: string; // Optional - defaults to current user
  title: string;
  description: string;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
}

export interface BroadcastNotificationRequest {
  title: string;
  description: string;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
  userIds?: string[]; // If provided, send to specific users only
}

export interface CleanupNotificationsRequest {
  daysToKeep?: number; // Default: 30
}

export class NotificationEdgeFunctions {
  /**
   * Create notification via Edge Function
   * Uses server-side processing for better security and validation
   */
  static async createNotification(
    request: CreateNotificationRequest
  ): Promise<{ notificationId: string }> {
    try {
      const { data, error } = await supabase.functions.invoke('create-notification', {
        body: request,
      });

      if (error) {
        throw error;
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to create notification');
      }

      return { notificationId: data.notificationId };
    } catch (error) {
      console.error('Edge Function - createNotification error:', error);
      throw error;
    }
  }

  /**
   * Broadcast notification to multiple users via Edge Function
   * Admin-only operation
   */
  static async broadcastNotification(
    request: BroadcastNotificationRequest
  ): Promise<{ notificationCount: number; notificationIds: string[] }> {
    try {
      const { data, error } = await supabase.functions.invoke('broadcast-notification', {
        body: request,
      });

      if (error) {
        throw error;
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to broadcast notification');
      }

      return {
        notificationCount: data.notificationCount,
        notificationIds: data.notificationIds,
      };
    } catch (error) {
      console.error('Edge Function - broadcastNotification error:', error);
      throw error;
    }
  }

  /**
   * Cleanup old notifications via Edge Function
   * Removes read notifications older than specified days
   */
  static async cleanupOldNotifications(
    daysToKeep: number = 30
  ): Promise<{ deletedCount: number }> {
    try {
      const { data, error } = await supabase.functions.invoke('cleanup-notifications', {
        body: { daysToKeep },
      });

      if (error) {
        throw error;
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to cleanup notifications');
      }

      return { deletedCount: data.deletedCount };
    } catch (error) {
      console.error('Edge Function - cleanupOldNotifications error:', error);
      throw error;
    }
  }

  /**
   * Quick helpers for common operations
   */
  static async sendWelcomeNotification(userId: string, userName: string): Promise<void> {
    await this.createNotification({
      userId,
      title: 'Welcome to SuperPrompt! 🎉',
      description: `Hi ${userName}! Get started with your first enhanced prompt.`,
      priority: 'medium',
      category: 'onboarding',
      actionLabel: 'Get Started',
      actionUrl: '/dashboard',
    });
  }

  static async sendQuotaWarning(
    userId: string,
    percentage: number,
    planName: string,
    remaining: number
  ): Promise<void> {
    const priority = percentage >= 95 ? 'high' : 'medium';
    const title = percentage >= 95 ? '⚠️ Quota Almost Exhausted' : 'Usage Alert';

    await this.createNotification({
      userId,
      title,
      description: `You've used ${percentage}% of your ${planName} quota. ${remaining} prompts remaining.`,
      priority,
      category: 'billing',
      actionLabel: percentage >= 95 ? 'Upgrade Now' : 'View Usage',
      actionUrl: '/dashboard',
    });
  }

  static async sendMaintenanceAlert(date: string, duration: string): Promise<void> {
    await this.broadcastNotification({
      title: 'Scheduled Maintenance',
      description: `Maintenance scheduled for ${date}. Expected duration: ${duration}.`,
      priority: 'high',
      category: 'system',
      actionLabel: 'View Status',
      actionUrl: '/status',
    });
  }
}

