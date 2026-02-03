# 🚀 Stripe Webhook Quick Setup Guide

Follow these simple steps to automatically configure your Stripe webhook endpoint.

---

## 📋 Step 1: Get Your Stripe Secret Key

1. **Open Stripe Dashboard**
   - Go to: https://dashboard.stripe.com/apikeys
   - Make sure you're in **Test mode** (toggle in top right)

2. **Copy Your Secret Key**
   - Find **"Secret key"** under **"Standard keys"**
   - Click **"Reveal test key"** (or it might already be visible)
   - Copy the key (starts with `sk_test_...`)
   - ⚠️ **Keep this secret!** Don't share it publicly.

---

## 📦 Step 2: Install Dependencies

Open your terminal in the project folder and run:

```bash
# Install Stripe SDK
pnpm add stripe

# Install TypeScript execution tool (if not already installed)
pnpm add -D @types/node tsx
```

**What this does:**
- `stripe` - Official Stripe library to interact with Stripe API
- `tsx` - Lets us run TypeScript files directly
- `@types/node` - TypeScript types for Node.js

**Alternative:** If `tsx` command doesn't work, use `pnpm exec tsx` or `npx tsx` instead:
```bash
# Use this if "tsx: command not found" error appears
STRIPE_SECRET_KEY=sk_test_... pnpm exec tsx scripts/configure-stripe-webhook.ts
```

---

## ⚙️ Step 3: Run the Configuration Script

Run this command in your terminal (replace `YOUR_SECRET_KEY` with the key you copied):

**Option 1: Using tsx directly (if installed globally)**
```bash
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY tsx scripts/configure-stripe-webhook.ts
```

**Option 2: Using pnpm exec (recommended if tsx not found)**
```bash
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY pnpm exec tsx scripts/configure-stripe-webhook.ts
```

**Option 3: Using npx**
```bash
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY npx tsx scripts/configure-stripe-webhook.ts
```

**Example:**
```bash
STRIPE_SECRET_KEY=sk_test_51AbC123... pnpm exec tsx scripts/configure-stripe-webhook.ts
```

**What happens:**
- ✅ Script connects to Stripe
- ✅ Creates webhook endpoint at: `https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook`
- ✅ Configures 4 event types automatically
- ✅ Shows you the signing secret

---

## 📝 Step 4: Copy the Signing Secret

After the script runs, you'll see output like this:

```
✅ Webhook endpoint created successfully!

📋 Configuration Details:
   ID: we_1234567890
   URL: https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook
   Status: enabled
   Events: customer.subscription.updated, invoice.payment_failed, ...

🔐 Webhook Signing Secret:
   whsec_abc123xyz789...
```

**Copy the signing secret** (the `whsec_...` value).

---

## 🔐 Step 5: Add Secret to Supabase

Add the signing secret to your Supabase project:

```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET_HERE
```

**Example:**
```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_abc123xyz789...
```

**What this does:**
- Stores the secret securely in Supabase
- Your Edge Function can use it to verify webhook signatures
- Protects against fake webhook requests

---

## ✅ Step 6: Verify It's Working

### Option A: Check Stripe Dashboard
1. Go to: https://dashboard.stripe.com/webhooks
2. You should see your webhook endpoint listed
3. Status should be **"Enabled"**
4. Click on it to see details

### Option B: Test with Stripe CLI (Optional)
```bash
# Install Stripe CLI: https://stripe.com/docs/stripe-cli
stripe listen --forward-to https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook

# In another terminal, trigger a test:
stripe trigger customer.subscription.updated
```

---

## 🎯 What Gets Configured?

The script automatically sets up:

| Event Type | What It Does |
|------------|--------------|
| `customer.subscription.updated` | Triggers when subscription changes (upgrade/downgrade) |
| `invoice.payment_failed` | Triggers when payment fails (critical alert) |
| `customer.subscription.deleted` | Triggers when subscription is canceled |
| `invoice.payment_succeeded` | Triggers when payment succeeds (renewal confirmation) |

---

## 🐛 Troubleshooting

### Error: "STRIPE_SECRET_KEY environment variable is required"
**Fix:** Make sure you included the key in the command:
```bash
STRIPE_SECRET_KEY=sk_test_... tsx scripts/configure-stripe-webhook.ts
```

### Error: "StripeAuthenticationError"
**Fix:** 
- Check your secret key is correct
- Make sure you copied the entire key (no spaces)
- Verify you're using the right mode (test vs live)

### Error: "Cannot find module 'stripe'"
**Fix:** Run the install command again:
```bash
pnpm add stripe
```

### Error: "tsx: command not found"
**Fix:** Use `pnpm exec tsx` or `npx tsx` instead:
```bash
# Instead of: tsx scripts/configure-stripe-webhook.ts
# Use one of these:
pnpm exec tsx scripts/configure-stripe-webhook.ts
# OR
npx tsx scripts/configure-stripe-webhook.ts
```

### Webhook already exists
**Good news!** The script will detect this and:
- Show you the existing webhook details
- Update it if events are different
- Display the signing secret

---

## 🔄 For Production (Live Mode)

When you're ready for production:

1. **Switch to Live mode** in Stripe Dashboard
2. **Get your Live secret key** (starts with `sk_live_...`)
3. **Run the script again** with the live key:
   ```bash
   STRIPE_SECRET_KEY=sk_live_YOUR_LIVE_KEY tsx scripts/configure-stripe-webhook.ts
   ```
4. **Add the live signing secret** to Supabase production:
   ```bash
   supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_LIVE_SECRET --project-ref viewbqiflcsrjltctnpa
   ```

---

## 📚 Next Steps

After setup is complete:

1. ✅ Webhook is configured and receiving events
2. ✅ Your `stripe-webhook` Edge Function will process events
3. ✅ Notifications will be sent via `send-notification` function
4. ✅ Users will get in-app and email notifications for billing events

**That's it!** Your webhook is now configured and ready to handle Stripe billing events. 🎉

---

## 💡 Quick Reference

**Webhook URL:**
```
https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook
```

**Command to run:**
```bash
STRIPE_SECRET_KEY=sk_test_YOUR_KEY tsx scripts/configure-stripe-webhook.ts
```

**Add secret:**
```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET
```

**Check webhook status:**
- Dashboard: https://dashboard.stripe.com/webhooks

