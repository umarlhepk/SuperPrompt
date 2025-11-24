# 🏗️ NuePrompt Architecture - Simple Guide

## 📱 **What Your Extension Does**

User types text → Presses `Ctrl+Shift+Space` → AI makes it better → Inserts refined prompt

---

## 🎯 **3 Main Parts**

### 1. **Chrome Extension** (Frontend)
- Lives in user's browser
- Has a popup UI (Dashboard, Settings, etc.)
- Listens for keyboard shortcuts
- Shows notifications

### 2. **Supabase** (Backend)
- Database (stores users, usage, notifications)
- Edge Functions (serverless API endpoints)
- Authentication (Google sign-in)

### 3. **Portkey** (AI Gateway)
- Routes requests to AI providers (OpenAI, Groq)
- Uses virtual keys for security
- Tracks token usage

---

## 🔄 **How It Works (Simple Flow)**

```
1. User presses Ctrl+Shift+Space
   ↓
2. Extension captures selected text
   ↓
3. Extension calls Supabase Edge Function (ai-proxy)
   ↓
4. ai-proxy checks:
   - Is user logged in? ✅
   - Rate limit OK? ✅
   - Quota not exceeded? ✅
   ↓
5. ai-proxy calls Portkey with virtual key
   ↓
6. Portkey routes to AI (Groq for free, OpenAI for paid)
   ↓
7. AI refines the prompt
   ↓
8. Refined prompt goes back to extension
   ↓
9. Extension inserts refined prompt into text field
   ✨ Done!
```

---

## 🔧 **Your 3 Edge Functions Explained**

### **1. ai-proxy** (MOST IMPORTANT)
**What it does**: Handles ALL AI requests securely

**Flow**:
```
Extension → ai-proxy → Portkey → AI Model → Response
```

**Checks before calling AI**:
- ✅ User authenticated?
- ✅ Rate limit OK? (3 requests/10 seconds)
- ✅ Quota not exceeded? (30 prompts/month for free)
- ✅ Kill switch OFF?

**Safety features**:
- Virtual keys expire in 60 minutes
- Auto-disable VK after 3 errors
- Free users → Groq (cheap)
- Paid users → OpenAI (better quality)

**Files**:
- `supabase/functions/ai-proxy/index.ts`

---

### **2. get-temp-key** (LEGACY - Less Used Now)
**What it does**: Creates virtual keys for Portkey

**Note**: `ai-proxy` now handles VK creation internally, so this is mostly backup.

**Flow**:
```
Extension → get-temp-key → Portkey API → Virtual Key
```

**Files**:
- `supabase/functions/get-temp-key/index.ts`

---

### **3. budget-monitor** (COST PROTECTION)
**What it does**: Monitors your spending and sends alerts

**Checks**:
- Daily cost > $20? → Warning alert
- Daily cost > $50? → Critical alert
- Monthly cost > $200? → Critical alert

**Flow**:
```
Cron job (every hour) → budget-monitor → Check usage_logs → Calculate costs → Send alerts
```

**How to use**:
```bash
# Manual check
curl -X POST https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/budget-monitor \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"

# Automated (set up cron job to run every hour)
```

**Files**:
- `supabase/functions/budget-monitor/index.ts`

---

## 📊 **Database Tables (Simple)**

### **users** (Supabase Auth)
- Stores user accounts (Google OAuth)

### **subscriptions**
- Which plan is user on? (Trial, Starter, Plus, Pro)

### **plans**
- Plan details (price, prompt limit, features)

### **prompt_usage**
- How many prompts user used this month

### **usage_logs**
- Every single prompt refinement (timestamp, tokens, model)

### **notifications**
- User notifications (quota warnings, errors, etc.)

### **virtual_keys**
- Active Portkey virtual keys (expires in 60 min)

### **rate_limits**
- Tracks requests per user (3 per 10 seconds)

### **budget_alerts**
- Spending alerts ($20/$50 daily, $200 monthly)

### **system_settings**
- Kill switch (`ai_enabled: true/false`)

---

## 🔐 **Security (How We Protect You)**

### **API Keys**
- ❌ NEVER in extension code
- ✅ ONLY in Supabase Edge Functions (server-side)

### **Virtual Keys**
- Short-lived (60 minutes)
- Auto-disabled after 3 errors
- Limited power (max tokens per request)

### **Rate Limits**
- 3 requests per 10 seconds per user
- Prevents abuse

### **Quotas**
- Free: 30 prompts/month
- Paid: Higher limits
- Enforced server-side

---

## 💰 **How Budget Alerts Work**

### **Setup** (Already Done!)
1. ✅ `budget-monitor` Edge Function deployed
2. ✅ `budget_alerts` table created
3. ✅ Thresholds set: $20, $50, $200

### **How to Get Alerts**

#### **Option 1: Manual Check (Quick Test)**
```bash
curl -X POST https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/budget-monitor \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"
```

Response:
```json
{
  "status": "ok",
  "daily_cost": 2.50,
  "monthly_cost": 45.30,
  "alerts": [],
  "thresholds": {
    "daily_1": 20,
    "daily_2": 50,
    "monthly": 200
  }
}
```

#### **Option 2: Automated (Recommended)**

**A. Using GitHub Actions** (Free, Easy)
1. Create `.github/workflows/budget-monitor.yml`:
```yaml
name: Budget Monitor
on:
  schedule:
    - cron: '0 * * * *'  # Every hour
jobs:
  monitor:
    runs-on: ubuntu-latest
    steps:
      - name: Check Budget
        run: |
          curl -X POST ${{ secrets.SUPABASE_URL }}/functions/v1/budget-monitor \
            -H "Authorization: Bearer ${{ secrets.SERVICE_ROLE_KEY }}"
```

2. Add secrets in GitHub repo settings:
   - `SUPABASE_URL`
   - `SERVICE_ROLE_KEY`

**B. Using cron-job.org** (Free, No Code)
1. Go to https://cron-job.org
2. Create account
3. Add new cron job:
   - URL: `https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/budget-monitor`
   - Schedule: Every hour
   - Add header: `Authorization: Bearer YOUR_SERVICE_ROLE_KEY`

**C. Using Supabase pg_cron** (Built-in)
```sql
-- Run budget monitor every hour
SELECT cron.schedule(
  'budget-monitor-hourly',
  '0 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/budget-monitor',
    headers := '{"Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb
  );
  $$
);
```

### **Where Alerts Go**
1. **Database**: Stored in `budget_alerts` table
2. **View alerts**:
```sql
SELECT * FROM budget_alerts ORDER BY created_at DESC LIMIT 10;
```

### **Add Email/Slack Notifications** (Optional)
Edit `budget-monitor/index.ts`:
```typescript
// After storing alerts
if (alerts.length > 0) {
  // Send email
  await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('SENDGRID_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: 'your@email.com' }] }],
      from: { email: 'alerts@nueprompt.com' },
      subject: '🚨 Budget Alert',
      content: [{ type: 'text/plain', value: alerts.join('\n') }],
    }),
  });

  // Or Slack
  await fetch('https://hooks.slack.com/services/YOUR/WEBHOOK', {
    method: 'POST',
    body: JSON.stringify({ text: alerts.join('\n') }),
  });
}
```

---

## 🔔 **How Notifications Work**

### **Automatic Notifications** (Already Working!)

#### **1. Quota Warnings** (75% and 90%)
- Triggered in `ai-proxy` Edge Function
- Automatically creates notification when you hit 75% or 90% of monthly quota
- Shows in notification center (bell icon in popup)

#### **2. Quota Exceeded**
- When user hits 100% of monthly limit
- Shows error message + creates persistent notification

#### **3. Rate Limit**
- When user makes too many requests (>3 in 10 seconds)
- Shows error message + creates notification

#### **4. Auth Errors**
- When user tries to use AI without signing in
- Creates notification with "Sign In" button

### **How to See Notifications**
1. Open extension popup
2. Click bell icon (top right)
3. See all notifications with:
   - Priority (low/medium/high)
   - Timestamp
   - Action buttons

### **Test Notifications**
```typescript
// In browser console
import { NotificationHelper } from './lib/services/notification-helper';

// Test quota warning
await NotificationHelper.notifyQuotaWarning(45, 50); // 90% used

// Test quota exceeded
await NotificationHelper.notifyQuotaExceeded(50, 50);

// Test rate limit
await NotificationHelper.notifyRateLimit();
```

---

## 🎨 **Architecture Diagram**

```
┌─────────────────────────────────────────────────────────────┐
│                    CHROME EXTENSION                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Popup   │  │ Content  │  │Background│  │  Storage │   │
│  │   UI     │  │  Script  │  │  Script  │  │  (Local) │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └──────────┘   │
└───────┼─────────────┼─────────────┼─────────────────────────┘
        │             │             │
        │             │             │ (All calls go through)
        │             │             │
        ▼             ▼             ▼
┌─────────────────────────────────────────────────────────────┐
│                      SUPABASE                                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              EDGE FUNCTIONS                           │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │  │
│  │  │ai-proxy  │  │get-temp  │  │ budget   │           │  │
│  │  │(MAIN)    │  │  -key    │  │ -monitor │           │  │
│  │  └────┬─────┘  └──────────┘  └──────────┘           │  │
│  └───────┼──────────────────────────────────────────────┘  │
│          │                                                   │
│  ┌───────┼──────────────────────────────────────────────┐  │
│  │       ▼         DATABASE (Postgres)                   │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │  │
│  │  │  users   │  │  usage   │  │  notify  │           │  │
│  │  │  plans   │  │  logs    │  │  -cations│           │  │
│  │  │  subs    │  │  quotas  │  │  alerts  │           │  │
│  │  └──────────┘  └──────────┘  └──────────┘           │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
        │
        │ (Secure API call with virtual key)
        │
        ▼
┌─────────────────────────────────────────────────────────────┐
│                      PORTKEY                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Virtual Key Router                                   │  │
│  │  - Creates short-lived keys                           │  │
│  │  - Routes to correct AI provider                      │  │
│  └────┬─────────────────────────────────────────────┬───┘  │
└───────┼─────────────────────────────────────────────┼───────┘
        │                                             │
        ▼                                             ▼
┌──────────────┐                              ┌──────────────┐
│     GROQ     │                              │    OPENAI    │
│  (Free Tier) │                              │ (Paid Tiers) │
│              │                              │              │
│ gpt-oss-120b │                              │ gpt-4o-mini  │
│              │                              │   gpt-4o     │
└──────────────┘                              └──────────────┘
```

---

## 🚀 **Quick Start Guide**

### **1. User Signs In**
- Clicks "Sign in with Google"
- OAuth popup opens
- User authorizes
- Session stored in Chrome Storage

### **2. User Triggers Refinement**
- Selects text
- Presses `Ctrl+Shift+Space`
- Extension sends to `ai-proxy`

### **3. ai-proxy Processes**
- Checks auth ✅
- Checks rate limit ✅
- Checks quota ✅
- Gets/creates virtual key
- Calls Portkey
- Returns refined prompt

### **4. Extension Shows Result**
- Inserts refined prompt
- Updates usage stats
- Shows notification (if needed)

---

## 📈 **Monitoring Your System**

### **Check Current Usage**
```sql
-- Today's usage
SELECT COUNT(*) as prompts_today, SUM(tokens_used) as tokens_today
FROM usage_logs
WHERE created_at >= CURRENT_DATE;

-- This month's usage
SELECT user_id, used as prompts_used
FROM prompt_usage
WHERE cycle_start = date_trunc('month', CURRENT_DATE);
```

### **Check Budget**
```sql
-- Recent budget alerts
SELECT * FROM budget_alerts ORDER BY created_at DESC LIMIT 10;
```

### **Check Notifications**
```sql
-- Unread notifications
SELECT * FROM notifications WHERE is_read = false;
```

### **Check Virtual Keys**
```sql
-- Active virtual keys
SELECT * FROM virtual_keys WHERE is_active = true AND expires_at > NOW();
```

---

## ✅ **Summary**

### **Your Architecture is:**
- ✅ **Secure**: API keys server-side only
- ✅ **Safe**: Rate limits + quotas + kill switch
- ✅ **Cost-protected**: Budget alerts at $20/$50/$200
- ✅ **User-friendly**: Clear notifications + dashboard
- ✅ **Scalable**: Can handle thousands of users

### **Your Edge Functions:**
1. **ai-proxy**: Main AI request handler (MOST IMPORTANT)
2. **get-temp-key**: Virtual key creator (LEGACY)
3. **budget-monitor**: Cost protection (RUNS HOURLY)

### **Notifications Work:**
- ✅ Quota warnings (75%, 90%)
- ✅ Quota exceeded
- ✅ Rate limits
- ✅ Auth errors
- ✅ Real-time updates

**You're production-ready!** 🎉



