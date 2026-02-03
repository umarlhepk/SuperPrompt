/**
 * Notification Edge Function Client
 * 
 * Client wrapper for calling the send-notification Edge Function
 * Handles both in-app and email delivery via the unified router
 */

import { supabase } from '../supabase';

export interface SendNotificationPayload {
    userId: string;
    userEmail?: string;
    templateId: string;
    title: string;
    description: string;
    priority?: 'low' | 'medium' | 'high';
    category?: string;
    actionUrl?: string;
    actionLabel?: string;
    metadata?: Record<string, any>;
    forceInApp?: boolean;
    forceEmail?: boolean;
    skipInApp?: boolean;
    skipEmail?: boolean;
}

export interface SendNotificationResult {
    success: boolean;
    channels: {
        inApp: { sent: boolean; id: string | null; error: string | null };
        email: { sent: boolean; id: string | null; error: string | null };
    };
    message: string;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

/**
 * Send a notification via the unified send-notification Edge Function
 * This handles both in-app and email delivery based on the delivery matrix
 */
export async function sendNotification(
    payload: SendNotificationPayload
): Promise<SendNotificationResult> {
    try {
        // Get current session for auth header
        const { data: { session } } = await supabase.auth.getSession();

        const response = await fetch(`${SUPABASE_URL}/functions/v1/send-notification`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': session?.access_token ? `Bearer ${session.access_token}` : '',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('sendNotification error:', error);
        return {
            success: false,
            channels: {
                inApp: { sent: false, id: null, error: error instanceof Error ? error.message : 'Unknown error' },
                email: { sent: false, id: null, error: null },
            },
            message: 'Failed to send notification',
        };
    }
}

/**
 * Quick send helpers for common notification scenarios
 */
export const NotificationSender = {
    /**
     * Send welcome notification to a new user
     */
    async welcome(userId: string, userEmail: string, userName?: string): Promise<SendNotificationResult> {
        return sendNotification({
            userId,
            userEmail,
            templateId: 'welcome',
            title: 'Welcome to NuePrompt! 🎉',
            description: `Hi ${userName || 'there'}! Thanks for joining. Start by creating your first enhanced prompt.`,
            priority: 'medium',
            category: 'onboarding',
            actionLabel: 'Get Started',
            actionUrl: '/dashboard',
        });
    },

    /**
     * Send quota warning notification
     */
    async quotaWarning(
        userId: string,
        userEmail: string | undefined,
        percentage: number,
        planName: string,
        remaining: number
    ): Promise<SendNotificationResult> {
        const isHigh = percentage >= 95;
        const templateId = percentage >= 100 ? 'quota_exhausted' : (isHigh ? 'quota_warning_95' : 'quota_warning_80');

        return sendNotification({
            userId,
            userEmail,
            templateId,
            title: percentage >= 100 ? '🚫 Quota Exhausted' : (isHigh ? '⚠️ Quota Almost Exhausted' : 'Usage Alert'),
            description: percentage >= 100
                ? `You've used all ${planName} prompts for this month. Upgrade to continue using NuePrompt.`
                : `You've used ${percentage}% of your ${planName} quota. You have ${remaining} prompts remaining this month.`,
            priority: percentage >= 95 ? 'high' : 'medium',
            category: 'billing',
            actionLabel: percentage >= 80 ? 'Upgrade Now' : 'View Usage',
            actionUrl: percentage >= 80 ? '/pricing' : '/dashboard',
            metadata: { percentage, planName, remaining },
        });
    },

    /**
     * Send subscription event notification
     */
    async subscriptionEvent(
        userId: string,
        userEmail: string,
        event: 'upgraded' | 'renewed' | 'expiring' | 'canceled' | 'payment_failed',
        planName: string,
        metadata?: Record<string, any>
    ): Promise<SendNotificationResult> {
        const templates = {
            upgraded: {
                templateId: 'subscription_upgraded',
                title: '🎉 Successfully Upgraded!',
                description: `Welcome to ${planName}! You now have access to all premium features.`,
                priority: 'medium' as const,
                actionLabel: 'Explore Features',
            },
            renewed: {
                templateId: 'subscription_renewed',
                title: 'Subscription Renewed ✓',
                description: `Your ${planName} subscription has been automatically renewed.`,
                priority: 'low' as const,
                actionLabel: 'View Receipt',
            },
            expiring: {
                templateId: 'subscription_expiring',
                title: 'Subscription Expiring Soon',
                description: `Your ${planName} subscription expires in ${metadata?.daysRemaining || 3} days.`,
                priority: 'high' as const,
                actionLabel: 'Renew Now',
            },
            canceled: {
                templateId: 'subscription_canceled',
                title: 'Subscription Canceled',
                description: `Your ${planName} subscription has been canceled. You'll retain access until the end of your billing period.`,
                priority: 'high' as const,
                actionLabel: 'Reactivate',
            },
            payment_failed: {
                templateId: 'payment_failed',
                title: '⚠️ Payment Failed',
                description: `We couldn't process your payment for ${planName}. Please update your payment method.`,
                priority: 'high' as const,
                actionLabel: 'Update Payment',
            },
        };

        const template = templates[event];

        return sendNotification({
            userId,
            userEmail,
            templateId: template.templateId,
            title: template.title,
            description: template.description,
            priority: template.priority,
            category: 'billing',
            actionLabel: template.actionLabel,
            actionUrl: '/billing',
            metadata: { event, planName, ...metadata },
        });
    },

    /**
     * Send security alert notification
     */
    async securityAlert(
        userId: string,
        userEmail: string,
        alertType: 'new_login' | 'password_changed',
        metadata?: Record<string, any>
    ): Promise<SendNotificationResult> {
        const templates = {
            new_login: {
                templateId: 'new_login',
                title: '🔒 New Login Detected',
                description: `New sign-in to your account from ${metadata?.device || 'a new device'}. If this wasn't you, secure your account immediately.`,
            },
            password_changed: {
                templateId: 'password_changed',
                title: '🔒 Password Changed',
                description: 'Your password was successfully changed. If this wasn\'t you, contact support immediately.',
            },
        };

        const template = templates[alertType];

        return sendNotification({
            userId,
            userEmail,
            templateId: template.templateId,
            title: template.title,
            description: template.description,
            priority: 'high',
            category: 'security',
            actionLabel: 'Review Security',
            actionUrl: '/settings/security',
            metadata: { alertType, ...metadata },
        });
    },
};
