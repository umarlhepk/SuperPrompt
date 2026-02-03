# ✅ Stripe Webhook Setup Checklist

Follow these steps in order. Check each box as you complete it.

---

## 📝 Pre-Setup

- [ ] **Open terminal** in your project folder (`/Users/mac/Desktop/SuperPrompt`)
- [ ] **Have Stripe Dashboard open** in your browser: https://dashboard.stripe.com/apikeys

---

## 🔑 Step 1: Get Stripe Secret Key (2 minutes)

- [ ] Go to: https://dashboard.stripe.com/apikeys
- [ ] Make sure you're in **Test mode** (toggle in top right)
- [ ] Find **"Secret key"** section
- [ ] Click **"Reveal test key"** (if hidden)
- [ ] **Copy the key** (starts with `sk_test_...`)
- [ ] **Paste it somewhere safe** (you'll need it in Step 3)

**Example key format:** `sk_test_51AbC123xyz789...`

---

## 📦 Step 2: Install Packages (1 minute)

Run these commands in your terminal:

```bash
pnpm add stripe
pnpm add -D @types/node tsx
```

- [ ] First command completed (`pnpm add stripe`)
- [ ] Second command completed (`pnpm add -D @types/node tsx`)
- [ ] No errors shown

**Expected output:** Shows package installation progress, then "Done"

---

## ⚙️ Step 3: Run Configuration Script (1 minute)

**Replace `YOUR_SECRET_KEY` with the key you copied in Step 1:**

**If you get "tsx: command not found", use `pnpm exec tsx` instead:**

```bash
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY pnpm exec tsx scripts/configure-stripe-webhook.ts
```

**Example (don't copy this, use YOUR key):**
```bash
STRIPE_SECRET_KEY=sk_test_51AbC123xyz789... pnpm exec tsx scripts/configure-stripe-webhook.ts
```

- [ ] Command executed
- [ ] Script ran without errors
- [ ] Saw "✅ Webhook endpoint created successfully!" message
- [ ] **Copied the signing secret** (starts with `whsec_...`)

**Expected output:**
```
🔧 Configuring Stripe webhook endpoint...
📍 Webhook URL: https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook

✅ Webhook endpoint created successfully!
📋 Configuration Details:
   ID: we_1234567890
   URL: https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook
   Status: enabled
   Events: customer.subscription.updated, invoice.payment_failed, ...

🔐 Webhook Signing Secret:
   whsec_abc123xyz789...
```

---

## 🔐 Step 4: Add Secret to Supabase (30 seconds)

**Replace `YOUR_SECRET` with the `whsec_...` value from Step 3:**

```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET
```

**Example:**
```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_abc123xyz789...
```

- [ ] Command executed
- [ ] Saw success message (or no error)

**Expected output:** Secret stored successfully (or similar confirmation)

---

## ✅ Step 5: Verify Setup (1 minute)

- [ ] Go to: https://dashboard.stripe.com/webhooks
- [ ] See your webhook endpoint listed
- [ ] Status shows **"Enabled"**
- [ ] Click on it to see details
- [ ] Verify it shows 4 events configured

**What you should see:**
- ✅ Endpoint URL: `https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook`
- ✅ Status: **Enabled**
- ✅ Events: 4 event types listed

---

## 🎉 Done!

Your Stripe webhook is now configured! 

**What happens next:**
- ✅ Stripe will send billing events to your webhook
- ✅ Your `stripe-webhook` Edge Function will process them
- ✅ Users will receive notifications via `send-notification` function

---

## 🆘 If Something Goes Wrong

### Script says "STRIPE_SECRET_KEY environment variable is required"
→ Make sure you included `STRIPE_SECRET_KEY=` before the key in the command

### Script says "StripeAuthenticationError"
→ Check your secret key is correct and complete (no spaces, full key)

### Can't find webhook in Stripe Dashboard
→ Make sure you're looking in the same mode (Test/Live) as your secret key

### "Cannot find module 'stripe'"
→ Run `pnpm add stripe` again

---

## 📞 Quick Reference

**Webhook URL:**
```
https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/stripe-webhook
```

**Full command template:**
```bash
STRIPE_SECRET_KEY=sk_test_YOUR_KEY_HERE pnpm exec tsx scripts/configure-stripe-webhook.ts
```

**Add secret:**
```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET_HERE
```

---

**Total time: ~5 minutes** ⏱️

