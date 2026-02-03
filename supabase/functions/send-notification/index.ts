// @ts-nocheck
// Edge Function: Send Notification (Multi-Channel Router)
// POST /functions/v1/send-notification
// Supports both in-app (Supabase) and email (Resend) delivery

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { Resend } from 'npm:resend@4.0.0'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Delivery matrix: which notification types go to which channels
const DELIVERY_MATRIX: Record<string, { inApp: boolean; email: boolean }> = {
    // System
    'maintenance_scheduled': { inApp: true, email: true },
    'maintenance_completed': { inApp: true, email: false },
    'service_degradation': { inApp: true, email: true },
    'new_version': { inApp: true, email: false },

    // Security (always both)
    'security_alert': { inApp: true, email: true },
    'new_login': { inApp: true, email: true },
    'password_changed': { inApp: true, email: true },

    // Billing
    'subscription_upgraded': { inApp: true, email: true },
    'subscription_renewed': { inApp: true, email: true },
    'subscription_expiring': { inApp: true, email: true },
    'subscription_canceled': { inApp: true, email: true },
    'payment_failed': { inApp: true, email: true },
    'payment_pending': { inApp: true, email: true },

    // Usage
    'quota_warning_80': { inApp: true, email: false },
    'quota_warning_95': { inApp: true, email: true },
    'quota_exhausted': { inApp: true, email: true },
    'quota_reset': { inApp: true, email: false },

    // Engagement
    'welcome': { inApp: true, email: true },
    'feedback_request': { inApp: true, email: false },
    'new_feature': { inApp: true, email: false },
    'achievement_unlocked': { inApp: true, email: false },

    // Default fallback
    'default': { inApp: true, email: false },
}

interface NotificationPayload {
    userId: string
    userEmail?: string // Required for email delivery
    templateId: string // Maps to delivery matrix
    title: string
    description: string
    priority?: 'low' | 'medium' | 'high'
    category?: string
    actionUrl?: string
    actionLabel?: string
    metadata?: Record<string, any>
    // Override delivery channels
    forceInApp?: boolean
    forceEmail?: boolean
    skipInApp?: boolean
    skipEmail?: boolean
}

// Simple email template (can be replaced with React Email later)
function generateEmailHtml(payload: NotificationPayload): string {
    const priorityColor = payload.priority === 'high' ? '#dc2626' :
        payload.priority === 'medium' ? '#f59e0b' : '#6b7280'

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${payload.title}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f4f5; margin: 0; padding: 40px 20px;">
  <div style="max-width: 560px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); padding: 24px 32px;">
      <h1 style="margin: 0; color: white; font-size: 20px; font-weight: 600;">NuePrompt</h1>
    </div>
    
    <!-- Content -->
    <div style="padding: 32px;">
      <div style="display: inline-block; background: ${priorityColor}15; color: ${priorityColor}; font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 100px; margin-bottom: 16px;">
        ${payload.category?.toUpperCase() || 'NOTIFICATION'}
      </div>
      
      <h2 style="margin: 0 0 12px 0; color: #18181b; font-size: 22px; font-weight: 600;">${payload.title}</h2>
      <p style="margin: 0 0 24px 0; color: #52525b; font-size: 16px; line-height: 1.6;">${payload.description}</p>
      
      ${payload.actionUrl ? `
      <a href="${payload.actionUrl}" style="display: inline-block; background: #3b82f6; color: white; font-size: 14px; font-weight: 500; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
        ${payload.actionLabel || 'View Details'}
      </a>
      ` : ''}
    </div>
    
    <!-- Footer -->
    <div style="padding: 24px 32px; background: #fafafa; border-top: 1px solid #e4e4e7;">
      <p style="margin: 0; color: #a1a1aa; font-size: 12px;">
        You received this email because you have an account with NuePrompt.
        <br><a href="https://nueprompt.com/settings/notifications" style="color: #71717a;">Manage notification preferences</a>
      </p>
    </div>
  </div>
</body>
</html>
`
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
            { auth: { autoRefreshToken: false, persistSession: false } }
        )

        // Optional: Verify auth for non-service calls
        const authHeader = req.headers.get('Authorization')
        const serviceKey = req.headers.get('x-service-key')

        // Allow service-to-service calls with service key, or authenticated user calls
        if (!serviceKey && authHeader) {
            const token = authHeader.replace('Bearer ', '')
            const { error: authError } = await supabaseClient.auth.getUser(token)
            if (authError) {
                throw new Error('Unauthorized')
            }
        }

        const payload: NotificationPayload = await req.json()

        if (!payload.userId || !payload.title || !payload.description) {
            throw new Error('userId, title, and description are required')
        }

        // Check user preferences
        let prefs = {
            email_enabled: true,
            in_app_enabled: true,
            marketing_emails: true,
            security_emails: true,
            billing_emails: true,
            product_updates: true
        }

        try {
            const { data: userPrefs } = await supabaseClient
                .from('notification_preferences')
                .select('*')
                .eq('user_id', payload.userId)
                .maybeSingle()

            if (userPrefs) {
                prefs = { ...prefs, ...userPrefs }
            }
        } catch (prefError) {
            console.error('Error fetching user preferences:', prefError)
            // Continue with defaults
        }

        // Determine delivery channels
        const matrix = DELIVERY_MATRIX[payload.templateId] || DELIVERY_MATRIX['default']

        let shouldSendInApp = (matrix.inApp || payload.forceInApp) && !payload.skipInApp
        let shouldSendEmail = (matrix.email || payload.forceEmail) && !payload.skipEmail && payload.userEmail

        // Apply Global Preferences
        if (shouldSendInApp && !prefs.in_app_enabled && !payload.forceInApp) {
            // Security alerts ignore global toggles unless specifically disabled
            if (payload.category !== 'security') shouldSendInApp = false
        }

        if (shouldSendEmail && !prefs.email_enabled && !payload.forceEmail) {
            if (payload.category !== 'security') shouldSendEmail = false
        }

        // Apply Category Preferences (Email only)
        if (shouldSendEmail && !payload.forceEmail && payload.category !== 'security') {
            if (payload.category === 'billing' && !prefs.billing_emails) shouldSendEmail = false
            if (payload.category === 'feature' && !prefs.product_updates) shouldSendEmail = false
            if (payload.category === 'marketing' && !prefs.marketing_emails) shouldSendEmail = false
        }

        const results = {
            inApp: { sent: false, id: null as string | null, error: null as string | null },
            email: { sent: false, id: null as string | null, error: null as string | null },
        }

        // 1. Send in-app notification
        if (shouldSendInApp) {
            try {
                const { data, error } = await supabaseClient.rpc('create_system_notification', {
                    p_user_id: payload.userId,
                    p_title: payload.title,
                    p_description: payload.description,
                    p_priority: payload.priority || 'medium',
                    p_category: payload.category || payload.templateId,
                    p_action_url: payload.actionUrl || null,
                    p_action_label: payload.actionLabel || null,
                    p_metadata: { ...payload.metadata, templateId: payload.templateId }
                })

                if (error) throw error
                results.inApp = { sent: true, id: data, error: null }
            } catch (e) {
                results.inApp = { sent: false, id: null, error: e.message }
                console.error('In-app notification error:', e)
            }
        }

        // 2. Send email notification
        if (shouldSendEmail && payload.userEmail) {
            try {
                const resendApiKey = Deno.env.get('RESEND_API_KEY')
                if (!resendApiKey) {
                    throw new Error('RESEND_API_KEY not configured')
                }

                const resend = new Resend(resendApiKey)
                const { data, error } = await resend.emails.send({
                    from: 'NuePrompt <notifications@nueprompt.com>',
                    to: payload.userEmail,
                    subject: payload.title,
                    html: generateEmailHtml(payload),
                })

                if (error) throw error
                results.email = { sent: true, id: data?.id || null, error: null }
            } catch (e) {
                results.email = { sent: false, id: null, error: e.message }
                console.error('Email notification error:', e)
            }
        }

        return new Response(
            JSON.stringify({
                success: results.inApp.sent || results.email.sent,
                channels: results,
                message: `Notification processed: in-app=${results.inApp.sent}, email=${results.email.sent}`
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 201
            }
        )

    } catch (error) {
        console.error('Send notification error:', error)

        return new Response(
            JSON.stringify({
                success: false,
                error: error.message || 'Internal server error'
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: error.message === 'Unauthorized' ? 401 : 500
            }
        )
    }
})
