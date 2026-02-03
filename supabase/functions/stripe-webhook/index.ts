// Edge Function: Stripe Webhook Handler
// POST /functions/v1/stripe-webhook
// Handles Stripe billing events and triggers notifications via send-notification

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface StripeEvent {
    id: string
    type: string
    data: {
        object: any
    }
}

interface NotificationPayload {
    userId: string
    userEmail?: string
    templateId: string
    title: string
    description: string
    priority?: 'low' | 'medium' | 'high'
    category?: string
    actionUrl?: string
    actionLabel?: string
    metadata?: Record<string, any>
}

/**
 * Get user info from Stripe customer ID
 */
async function getUserFromStripeCustomer(
    supabaseClient: any,
    stripeCustomerId: string
): Promise<{ userId: string; userEmail: string } | null> {
    try {
        const { data: subscription, error } = await supabaseClient
            .from('subscriptions')
            .select('user_id, stripe_customer_id')
            .eq('stripe_customer_id', stripeCustomerId)
            .single()

        if (error || !subscription) {
            console.error('Failed to find user for Stripe customer:', stripeCustomerId, error)
            return null
        }

        const userId = subscription.user_id

        // Try to get user email from auth.users using admin API
        let userEmail = ''
        try {
            const { data: userData, error: userError } = await supabaseClient.auth.admin.getUserById(userId)
            if (!userError && userData?.user?.email) {
                userEmail = userData.user.email
            } else {
                // Fallback: try to get email from users table if it exists
                const { data: userRecord } = await supabaseClient
                    .from('users')
                    .select('email')
                    .eq('id', userId)
                    .single()
                
                if (userRecord?.email) {
                    userEmail = userRecord.email
                }
            }
        } catch (emailError) {
            console.warn('Could not retrieve user email, proceeding without it:', emailError)
            // Email is optional for notifications, continue without it
        }

        return {
            userId: userId,
            userEmail: userEmail,
        }
    } catch (error) {
        console.error('Error getting user from Stripe customer:', error)
        return null
    }
}

/**
 * Call send-notification function
 */
async function sendNotification(
    supabaseUrl: string,
    serviceRoleKey: string,
    payload: NotificationPayload
): Promise<boolean> {
    try {
        // Construct notification URL - works for both local and production
        // Local: http://localhost:54321/functions/v1/send-notification
        // Production: https://[project-ref].supabase.co/functions/v1/send-notification
        const notificationUrl = `${supabaseUrl}/functions/v1/send-notification`
        
        const response = await fetch(notificationUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${serviceRoleKey}`,
                'x-service-key': serviceRoleKey,
            },
            body: JSON.stringify(payload),
        })

        if (!response.ok) {
            const errorText = await response.text()
            console.error('Failed to send notification:', response.status, errorText)
            return false
        }

        const result = await response.json()
        console.log('Notification sent successfully:', result)
        return result.success === true
    } catch (error) {
        console.error('Error calling send-notification:', error)
        return false
    }
}

/**
 * Handle customer.subscription.updated event
 */
async function handleSubscriptionUpdated(
    supabaseClient: any,
    supabaseUrl: string,
    serviceRoleKey: string,
    event: StripeEvent
): Promise<void> {
    const subscription = event.data.object
    const customerId = subscription.customer as string
    const status = subscription.status as string

    // Only trigger notification if status is active (upgrade/activation)
    if (status !== 'active') {
        console.log('Subscription updated but status is not active, skipping notification')
        return
    }

    const userInfo = await getUserFromStripeCustomer(supabaseClient, customerId)
    if (!userInfo) {
        console.error('Could not find user for customer:', customerId)
        return
    }

    const planName = subscription.items?.data?.[0]?.price?.nickname || 
                     subscription.items?.data?.[0]?.price?.product || 
                     'your plan'

    await sendNotification(supabaseUrl, serviceRoleKey, {
        userId: userInfo.userId,
        userEmail: userInfo.userEmail,
        templateId: 'subscription_upgraded',
        title: 'Subscription Updated',
        description: `Your subscription has been updated. You are now on the ${planName} plan.`,
        priority: 'medium',
        category: 'billing',
        actionUrl: 'https://nueprompt.com/settings/billing',
        actionLabel: 'View Billing',
        metadata: {
            stripe_event_id: event.id,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscription.id,
            status: status,
        },
    })
}

/**
 * Handle invoice.payment_failed event
 */
async function handlePaymentFailed(
    supabaseClient: any,
    supabaseUrl: string,
    serviceRoleKey: string,
    event: StripeEvent
): Promise<void> {
    const invoice = event.data.object
    const customerId = invoice.customer as string
    const amount = invoice.amount_due / 100 // Convert from cents
    const currency = invoice.currency.toUpperCase()

    const userInfo = await getUserFromStripeCustomer(supabaseClient, customerId)
    if (!userInfo) {
        console.error('Could not find user for customer:', customerId)
        return
    }

    await sendNotification(supabaseUrl, serviceRoleKey, {
        userId: userInfo.userId,
        userEmail: userInfo.userEmail,
        templateId: 'payment_failed',
        title: 'Payment Failed',
        description: `We couldn't process your payment of ${currency} ${amount.toFixed(2)}. Please update your payment method to continue using NuePrompt.`,
        priority: 'high',
        category: 'billing',
        actionUrl: 'https://nueprompt.com/settings/billing',
        actionLabel: 'Update Payment Method',
        metadata: {
            stripe_event_id: event.id,
            stripe_customer_id: customerId,
            stripe_invoice_id: invoice.id,
            amount: amount,
            currency: currency,
        },
    })
}

/**
 * Handle customer.subscription.deleted event
 */
async function handleSubscriptionDeleted(
    supabaseClient: any,
    supabaseUrl: string,
    serviceRoleKey: string,
    event: StripeEvent
): Promise<void> {
    const subscription = event.data.object
    const customerId = subscription.customer as string

    const userInfo = await getUserFromStripeCustomer(supabaseClient, customerId)
    if (!userInfo) {
        console.error('Could not find user for customer:', customerId)
        return
    }

    await sendNotification(supabaseUrl, serviceRoleKey, {
        userId: userInfo.userId,
        userEmail: userInfo.userEmail,
        templateId: 'subscription_canceled',
        title: 'Subscription Canceled',
        description: 'Your subscription has been canceled. You can reactivate it anytime from your billing settings.',
        priority: 'medium',
        category: 'billing',
        actionUrl: 'https://nueprompt.com/settings/billing',
        actionLabel: 'Reactivate Subscription',
        metadata: {
            stripe_event_id: event.id,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscription.id,
        },
    })
}

/**
 * Handle invoice.payment_succeeded event
 */
async function handlePaymentSucceeded(
    supabaseClient: any,
    supabaseUrl: string,
    serviceRoleKey: string,
    event: StripeEvent
): Promise<void> {
    const invoice = event.data.object
    const customerId = invoice.customer as string
    const amount = invoice.amount_paid / 100 // Convert from cents
    const currency = invoice.currency.toUpperCase()

    // Skip if this is the first payment (setup fee, etc.)
    if (invoice.billing_reason === 'subscription_create') {
        console.log('Skipping notification for initial subscription payment')
        return
    }

    const userInfo = await getUserFromStripeCustomer(supabaseClient, customerId)
    if (!userInfo) {
        console.error('Could not find user for customer:', customerId)
        return
    }

    await sendNotification(supabaseUrl, serviceRoleKey, {
        userId: userInfo.userId,
        userEmail: userInfo.userEmail,
        templateId: 'subscription_renewed',
        title: 'Payment Successful',
        description: `Your subscription has been renewed. Payment of ${currency} ${amount.toFixed(2)} was processed successfully.`,
        priority: 'low',
        category: 'billing',
        actionUrl: 'https://nueprompt.com/settings/billing',
        actionLabel: 'View Invoice',
        metadata: {
            stripe_event_id: event.id,
            stripe_customer_id: customerId,
            stripe_invoice_id: invoice.id,
            amount: amount,
            currency: currency,
        },
    })
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Missing Supabase configuration')
        }

        const supabaseClient = createClient(
            supabaseUrl,
            serviceRoleKey,
            { auth: { autoRefreshToken: false, persistSession: false } }
        )

        // Parse Stripe webhook event
        const event: StripeEvent = await req.json()

        if (!event.type || !event.id) {
            throw new Error('Invalid Stripe event format')
        }

        console.log('Processing Stripe event:', event.type, event.id)

        // Route to appropriate handler
        switch (event.type) {
            case 'customer.subscription.updated':
                await handleSubscriptionUpdated(supabaseClient, supabaseUrl, serviceRoleKey, event)
                break

            case 'invoice.payment_failed':
                await handlePaymentFailed(supabaseClient, supabaseUrl, serviceRoleKey, event)
                break

            case 'customer.subscription.deleted':
                await handleSubscriptionDeleted(supabaseClient, supabaseUrl, serviceRoleKey, event)
                break

            case 'invoice.payment_succeeded':
                await handlePaymentSucceeded(supabaseClient, supabaseUrl, serviceRoleKey, event)
                break

            default:
                console.log('Unhandled Stripe event type:', event.type)
                // Return success for unhandled events (Stripe expects 200)
                return new Response(
                    JSON.stringify({ received: true, message: 'Event type not handled' }),
                    {
                        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                        status: 200,
                    }
                )
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: `Processed ${event.type} event`,
                event_id: event.id,
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        )

    } catch (error) {
        console.error('Stripe webhook error:', error)

        return new Response(
            JSON.stringify({
                success: false,
                error: error.message || 'Internal server error',
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 500,
            }
        )
    }
})

