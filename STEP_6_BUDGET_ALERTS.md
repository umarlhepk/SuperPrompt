# Step 6: Budget Alerts Implementation

## Overview
Implemented spending protection with automated budget monitoring to prevent surprise bills.

---

## 1. Alert Thresholds

### Daily Alerts
- **$20/day**: Warning alert
- **$50/day**: Critical alert

### Monthly Alert
- **$200/month**: Critical alert

---

## 2. Implementation

### A. Database Schema
Created `budget_alerts` table to track spending alerts:

```sql
CREATE TABLE budget_alerts (
  id UUID PRIMARY KEY,
  alert_type TEXT CHECK (alert_type IN ('warning', 'critical')),
  message TEXT NOT NULL,
  daily_cost DECIMAL(10, 2),
  monthly_cost DECIMAL(10, 2),
  created_at TIMESTAMPTZ,
  acknowledged_at TIMESTAMPTZ,
  acknowledged_by UUID
);
```

### B. Budget Monitor Edge Function
**File**: `supabase/functions/budget-monitor/index.ts`

**Features**:
- Aggregates daily & monthly token usage
- Calculates estimated costs:
  - OpenAI GPT-4o: ~$5-10/1M tokens
  - OpenAI GPT-4o-mini: ~$0.40/1M tokens
  - Groq: ~$0.10/1M tokens (minimal)
- Checks against thresholds
- Stores alerts in database
- Returns current spending status

**Usage**:
```bash
# Manual check
curl -X POST https://your-project.supabase.co/functions/v1/budget-monitor \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"

# Automated (set up cron job)
# Run every hour: 0 * * * *
```

---

## 3. Cost Calculation Logic

```typescript
// Rough estimates (adjust based on actual pricing)
const calculateCost = (logs) => {
  let cost = 0;
  for (const log of logs) {
    const tokens = log.tokens_used || 0;
    if (log.provider === 'openai') {
      cost += (tokens / 1_000_000) * 5; // Conservative
    } else if (log.provider === 'groq') {
      cost += (tokens / 1_000_000) * 0.1; // Minimal
    }
  }
  return cost;
};
```

---

## 4. Notification Options

### Option 1: Portkey/OpenAI Dashboard (Recommended)
**Portkey**:
1. Go to Portkey Dashboard
2. Settings → Budget & Limits
3. Set daily/monthly caps
4. Add email for alerts

**OpenAI**:
1. Go to OpenAI Dashboard
2. Usage → Limits
3. Set hard/soft limits
4. Add notification email

### Option 2: Custom Notifications
Extend `budget-monitor` Edge Function:

```typescript
// Email via SendGrid/Resend
await sendEmail({
  to: 'your-email@example.com',
  subject: '🚨 Budget Alert',
  body: alerts.join('\n'),
});

// Slack webhook
await fetch('https://hooks.slack.com/services/YOUR/WEBHOOK', {
  method: 'POST',
  body: JSON.stringify({ text: alerts.join('\n') }),
});

// Discord webhook
await fetch('https://discord.com/api/webhooks/YOUR/WEBHOOK', {
  method: 'POST',
  body: JSON.stringify({ content: alerts.join('\n') }),
});
```

---

## 5. Automated Monitoring

### Setup Cron Job (Recommended)
Use Supabase Edge Functions with pg_cron or external cron:

**Option A: Supabase pg_cron**
```sql
-- Run budget monitor every hour
SELECT cron.schedule(
  'budget-monitor-hourly',
  '0 * * * *', -- Every hour
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/budget-monitor',
    headers := '{"Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb
  );
  $$
);
```

**Option B: External Cron (cron-job.org, GitHub Actions)**
```yaml
# .github/workflows/budget-monitor.yml
name: Budget Monitor
on:
  schedule:
    - cron: '0 * * * *' # Every hour
jobs:
  monitor:
    runs-on: ubuntu-latest
    steps:
      - name: Check Budget
        run: |
          curl -X POST ${{ secrets.SUPABASE_URL }}/functions/v1/budget-monitor \
            -H "Authorization: Bearer ${{ secrets.SERVICE_ROLE_KEY }}"
```

---

## 6. Emergency Kill Switch Integration

Budget monitor can auto-trigger kill switch:

```typescript
// In budget-monitor/index.ts
if (dailyCost >= DAILY_ALERT_2 || monthlyCost >= MONTHLY_ALERT) {
  // Auto-disable AI if critical threshold hit
  await supabaseClient
    .from('system_settings')
    .update({ value: { enabled: false } })
    .eq('key', 'ai_enabled');
  
  console.log('🛑 AI services auto-disabled due to budget');
}
```

---

## 7. Deployment

```bash
# Deploy budget monitor Edge Function
cd /Users/mac/Desktop/SuperPrompt
supabase functions deploy budget-monitor

# Apply migration
supabase db push

# Test manually
curl -X POST https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/budget-monitor \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"
```

---

## 8. Monitoring Dashboard

View alerts in Supabase:
```sql
-- Recent alerts
SELECT * FROM budget_alerts 
ORDER BY created_at DESC 
LIMIT 10;

-- Today's spending
SELECT 
  SUM(tokens_used) as total_tokens,
  provider,
  COUNT(*) as requests
FROM usage_logs
WHERE created_at >= CURRENT_DATE
GROUP BY provider;
```

---

## 9. Best Practices

1. **Set Conservative Limits**: Start low, increase as needed
2. **Multiple Alert Channels**: Email + Slack for redundancy
3. **Regular Reviews**: Check weekly spending trends
4. **Auto-Disable**: Link critical alerts to kill switch
5. **Test Alerts**: Manually trigger to verify notifications work

---

## 10. Cost Optimization Tips

- **Free tier users → Groq only** (already implemented)
- **Cache aggressively** (already implemented)
- **Rate limits** (already implemented)
- **Short VK TTL** (already implemented)
- **Monitor token usage per user** (track outliers)

---

## Status: ✅ COMPLETE

**Next Steps**:
- Deploy `budget-monitor` Edge Function
- Set up cron job (hourly checks)
- Configure notification method (email/Slack)
- Test with manual trigger
- Move to Step 8: Notification System



