# Stripe Webhook Configuration Guide

## Quick Setup (Using Script)

### Prerequisites
1. Install Stripe SDK (if not already installed):
```bash
pnpm add stripe
pnpm add -D @types/node tsx
```

2. Get your Stripe Secret Key from [Stripe Dashboard](https://dashboard.stripe.com/apikeys)

### Run the Configuration Script

```bash
STRIPE_SECRET_KEY=sk_test_... tsx scripts/configure-stripe-webhook.ts
```

Or for production:
```bash
STRIPE_SECRET_KEY=sk_live_... tsx scripts/configure-stripe-webhook.ts
```

The script will:
- ✅ Create the webhook endpoint at `https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook`
- ✅ Configure it to listen for:
  - `customer.subscription.updated`
  - `invoice.payment_failed`
  - `customer.subscription.deleted`
  - `invoice.payment_succeeded`
- ✅ Display the webhook signing secret

---

## Manual Setup (Stripe Dashboard)

If you prefer to configure manually:

### Step 1: Navigate to Webhooks
1. Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)
2. Click **"Create an event destination"** (or **"Add endpoint"** in older UI)

### Step 2: Configure Endpoint
1. **Endpoint URL**: 
   ```
   https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook
   ```

2. **Description**: `NuePrompt billing notifications`

3. **Select Events**: Choose these event types:
   - ✅ `customer.subscription.updated`
   - ✅ `invoice.payment_failed`
   - ✅ `customer.subscription.deleted`
   - ✅ `invoice.payment_succeeded`

4. **API Version**: Use your account's default or `2024-12-18.acacia`

5. Click **"Add endpoint"** or **"Create destination"**

### Step 3: Get Signing Secret
1. After creating, click on the webhook endpoint
2. Click **"Reveal"** next to **"Signing secret"**
3. Copy the secret (starts with `whsec_...`)

### Step 4: Add Secret to Supabase
```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## Verify Webhook is Working

### Test with Stripe CLI
```bash
# Install Stripe CLI: https://stripe.com/docs/stripe-cli
stripe listen --forward-to https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook

# In another terminal, trigger a test event:
stripe trigger customer.subscription.updated
```

### Check Webhook Logs
1. Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)
2. Click on your webhook endpoint
3. View **"Event deliveries"** tab to see incoming events

---

## Security: Add Webhook Signature Verification

Update `supabase/functions/stripe-webhook/index.ts` to verify signatures:

```typescript
import Stripe from 'npm:stripe@^14.0.0'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '')

serve(async (req) => {
  // ... existing code ...
  
  const signature = req.headers.get('stripe-signature')
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
  
  if (webhookSecret && signature) {
    try {
      const event = stripe.webhooks.constructEvent(
        await req.text(),
        signature,
        webhookSecret
      )
      // Process verified event...
    } catch (err) {
      return new Response('Invalid signature', { status: 400 })
    }
  }
})
```

---

## Troubleshooting

### Webhook Not Receiving Events
- ✅ Check webhook endpoint is **enabled** in Stripe Dashboard
- ✅ Verify URL is correct and publicly accessible
- ✅ Check Supabase Edge Function logs: `supabase functions logs stripe-webhook`
- ✅ Ensure events are selected in webhook configuration

### 401/403 Errors
- ✅ Verify `SUPABASE_SERVICE_ROLE_KEY` is set in Edge Function secrets
- ✅ Check that `send-notification` function is deployed

### Events Not Triggering Notifications
- ✅ Check Edge Function logs for errors
- ✅ Verify user lookup is working (check `subscriptions` table has `stripe_customer_id`)
- ✅ Ensure `send-notification` function is working correctly

---

## Production Checklist

- [ ] Webhook endpoint created in **Live mode** (not Test mode)
- [ ] Signing secret added to Supabase production secrets
- [ ] Webhook signature verification enabled
- [ ] Tested with real subscription events
- [ ] Monitoring set up for webhook failures
- [ ] Error handling and logging in place


