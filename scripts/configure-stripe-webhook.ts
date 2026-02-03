#!/usr/bin/env tsx
/**
 * Script to configure Stripe webhook endpoint via API
 * 
 * Usage:
 *   STRIPE_SECRET_KEY=sk_test_... tsx scripts/configure-stripe-webhook.ts
 * 
 * Or set in .env file:
 *   STRIPE_SECRET_KEY=sk_test_...
 */

import Stripe from 'stripe'

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY_TEST

if (!STRIPE_SECRET_KEY) {
  console.error('❌ Error: STRIPE_SECRET_KEY environment variable is required')
  console.log('\nUsage:')
  console.log('  STRIPE_SECRET_KEY=sk_test_... tsx scripts/configure-stripe-webhook.ts')
  process.exit(1)
}

const SUPABASE_PROJECT_ID = 'viewbqiflcsrjltctnpa'
const WEBHOOK_URL = `https://${SUPABASE_PROJECT_ID}.supabase.co/functions/v1/stripe-webhook`

const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
})

async function configureWebhook() {
  try {
    console.log('🔧 Configuring Stripe webhook endpoint...')
    console.log(`📍 Webhook URL: ${WEBHOOK_URL}\n`)

    // Event types to listen for
    const enabledEvents: Stripe.WebhookEndpointCreateParams.EnabledEvent[] = [
      'customer.subscription.updated',
      'invoice.payment_failed',
      'customer.subscription.deleted',
      'invoice.payment_succeeded',
    ]

    // Check if webhook already exists
    const existingEndpoints = await stripe.webhookEndpoints.list({ limit: 100 })
    const existingEndpoint = existingEndpoints.data.find(
      (endpoint) => endpoint.url === WEBHOOK_URL
    )

    if (existingEndpoint) {
      console.log('✅ Webhook endpoint already exists!')
      console.log(`   ID: ${existingEndpoint.id}`)
      console.log(`   Status: ${existingEndpoint.status}`)
      console.log(`   URL: ${existingEndpoint.url}`)
      console.log(`   Events: ${existingEndpoint.enabled_events.length} event types`)

      // Check if events need updating
      const needsUpdate =
        existingEndpoint.enabled_events.length !== enabledEvents.length ||
        !enabledEvents.every((event) => existingEndpoint.enabled_events.includes(event))

      if (needsUpdate) {
        console.log('\n🔄 Updating webhook events...')
        const updated = await stripe.webhookEndpoints.update(existingEndpoint.id, {
          enabled_events: enabledEvents,
          description: 'NuePrompt billing notifications',
        })
        console.log('✅ Webhook updated successfully!')
        console.log(`   Events: ${updated.enabled_events.join(', ')}`)
      } else {
        console.log('\n✅ Webhook is already configured correctly!')
      }

      // Get signing secret
      const secret = await stripe.webhookEndpoints.retrieve(existingEndpoint.id)
      console.log('\n📋 Webhook Signing Secret:')
      console.log(`   ${secret.secret || 'Click "Reveal" in Stripe Dashboard to view'}`)
      console.log('\n💡 Add this to your Supabase Edge Function secrets:')
      console.log(`   supabase secrets set STRIPE_WEBHOOK_SECRET=${secret.secret || 'YOUR_SECRET'}`)

      return
    }

    // Create new webhook endpoint
    console.log('📝 Creating new webhook endpoint...')
    const webhookEndpoint = await stripe.webhookEndpoints.create({
      url: WEBHOOK_URL,
      enabled_events: enabledEvents,
      description: 'NuePrompt billing notifications',
      api_version: '2024-12-18.acacia',
    })

    console.log('✅ Webhook endpoint created successfully!')
    console.log(`\n📋 Configuration Details:`)
    console.log(`   ID: ${webhookEndpoint.id}`)
    console.log(`   URL: ${webhookEndpoint.url}`)
    console.log(`   Status: ${webhookEndpoint.status}`)
    console.log(`   Events: ${webhookEndpoint.enabled_events.join(', ')}`)

    // Get signing secret
    const secret = await stripe.webhookEndpoints.retrieve(webhookEndpoint.id)
    console.log(`\n🔐 Webhook Signing Secret:`)
    console.log(`   ${secret.secret || 'Click "Reveal" in Stripe Dashboard to view'}`)
    console.log('\n💡 Next Steps:')
    console.log('   1. Add the signing secret to Supabase Edge Function secrets:')
    console.log(`      supabase secrets set STRIPE_WEBHOOK_SECRET=${secret.secret || 'YOUR_SECRET'}`)
    console.log('   2. Update stripe-webhook/index.ts to verify webhook signatures')
    console.log('   3. Test the webhook using Stripe CLI:')
    console.log('      stripe trigger customer.subscription.updated')

  } catch (error: any) {
    console.error('❌ Error configuring webhook:', error.message)
    if (error.type === 'StripeAuthenticationError') {
      console.error('\n💡 Make sure your STRIPE_SECRET_KEY is correct')
    }
    process.exit(1)
  }
}

configureWebhook()


