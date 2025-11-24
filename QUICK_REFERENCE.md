# 🚀 NuePrompt - Quick Reference Card

## 🧪 Test Commands

### **Test Notifications**
```javascript
// In browser console (extension popup or background page)
testNotifications()
```
This will test all 7 notification types (in-app + browser toasts if enabled).

### **Test Budget Monitor**
```bash
curl -X POST https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/budget-monitor \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"
```

### **Check Notification Settings**
```javascript
// In console
const state = useSettingsStore.getState();
console.log('Browser notifications:', state.notificationsEnabled);
```

---

## 🔧 Common Tasks

### **Enable Browser Notifications**
1. Open extension popup
2. Click Settings tab
3. Toggle "Browser Notifications" ON
4. Test with: `testNotifications()`

### **View Usage Stats**
1. Open extension popup
2. Dashboard tab shows:
   - Prompts used today
   - Prompts used this month
   - Remaining quota
   - Token counts

### **Check Notifications**
1. Click bell icon (top right)
2. See all in-app notifications
3. Search, filter, mark as read

### **Set Up Budget Monitoring**
```bash
cd /Users/mac/Desktop/SuperPrompt
./QUICK_SETUP_BUDGET_ALERTS.sh
```
Choose GitHub Actions for free automated hourly checks.

---

## 📊 Your Architecture

```
USER (Ctrl+Shift+Space)
  ↓
EXTENSION
  ↓
ai-proxy (checks auth, rate limit, quota)
  ↓
PORTKEY (with virtual key)
  ↓
AI MODEL (Groq free, OpenAI paid)
  ↓
REFINED PROMPT ✨

MEANWHILE (every hour):
budget-monitor → checks costs → sends alerts
```

---

## 🎯 Your 3 Edge Functions

1. **ai-proxy** (MAIN)
   - Handles ALL AI requests
   - Checks auth, rate limits, quotas
   - Sends notifications automatically
   - Free: Groq `openai/gpt-oss-120b`
   - Paid: OpenAI `gpt-4o-mini` / `gpt-4o`

2. **budget-monitor** (COST PROTECTION)
   - Monitors spending
   - Alerts: $20, $50, $200
   - Run hourly via cron

3. **get-temp-key** (BACKUP)
   - Creates virtual keys
   - Backup for ai-proxy
   - Keep it deployed

---

## 🔔 Notification Types

**Automatic** (sent by ai-proxy):
- Quota warning (75%)
- Quota warning (90%)
- Quota exceeded
- Rate limit
- Auth error

**Manual** (from budget monitor):
- Budget warning ($20, $50)
- Budget critical ($200)

**All notifications**:
- Show in bell icon (in-app)
- Show as Chrome toast (if enabled in Settings)

---

## 💰 Budget Monitor

**What it does**:
- Calculates daily/monthly costs
- Checks thresholds: $20, $50, $200
- Stores alerts in `budget_alerts` table

**How to use**:
1. Manual test (see command above)
2. Automated setup: `./QUICK_SETUP_BUDGET_ALERTS.sh`
3. View alerts: `SELECT * FROM budget_alerts ORDER BY created_at DESC;`

**Automation options**:
- GitHub Actions (free, recommended)
- cron-job.org (free, no code)
- Supabase pg_cron (built-in)

---

## 🐛 Troubleshooting

### **Extension shows login randomly**
✅ **FIXED** - Separated auth init from subscription sync

### **Dashboard shows wrong usage**
✅ **FIXED** - Now uses real backend data from `usage_logs`

### **Notifications too big**
✅ **FIXED** - Reduced to 320px width, 350px height

### **Browser toasts don't show**
1. Check Settings → "Browser Notifications" is ON
2. Check manifest has `notifications` permission ✅
3. Test with: `testNotifications()`

### **Budget monitor not working**
1. Check Service Role Key is correct
2. Test manually with curl command
3. Check `budget_alerts` table for entries

---

## 📁 Important Files

**Services**:
- `lib/services/portkey-secure-client.ts` - Calls ai-proxy
- `lib/services/notification-helper.ts` - Creates notifications
- `lib/services/browser-notification-service.ts` - Chrome toasts
- `lib/services/usage-service.ts` - Usage stats

**Edge Functions**:
- `supabase/functions/ai-proxy/index.ts` - Main AI handler
- `supabase/functions/budget-monitor/index.ts` - Cost monitoring
- `supabase/functions/get-temp-key/index.ts` - VK backup

**UI Components**:
- `components/ui/dashboard-tab.tsx` - Usage dashboard
- `components/ui/notification-center-v2.tsx` - Bell icon + notifications
- `components/ui/settings-tab.tsx` - Settings (includes notification toggle)

---

## 🎓 Learn More

**Documentation**:
- `COMPLETE_FIXES_SUMMARY.md` - All fixes explained
- `ARCHITECTURE_SIMPLE_GUIDE.md` - Architecture for beginners
- `FINAL_SUMMARY.md` - Complete project overview
- `FINAL_DEPLOYMENT_CHECKLIST.md` - Deployment steps

**Budget Monitoring**:
- `STEP_6_BUDGET_ALERTS.md` - Detailed budget setup
- `QUICK_SETUP_BUDGET_ALERTS.sh` - Automated setup script

---

## ✅ Production Checklist

- [x] Portkey 401 errors fixed
- [x] Virtual key safety implemented
- [x] Rate limits active (3/10s, 50/hour free, 200/hour paid)
- [x] Usage quotas enforced (30/month free)
- [x] Extension UX polished
- [x] Budget alerts ready ($20/$50/$200)
- [x] Kill switch available (`system_settings.ai_enabled`)
- [x] Notifications working (in-app + browser)
- [x] Dashboard shows real usage
- [x] All Edge Functions deployed

**You're production-ready!** 🎉

---

## 🚀 Deploy Now

```bash
# 1. Rebuild extension
npm run build

# 2. Load in Chrome
# chrome://extensions → Load unpacked → .output/chrome-mv3

# 3. Test everything
testNotifications()

# 4. Set up budget monitoring
./QUICK_SETUP_BUDGET_ALERTS.sh

# 5. Ship it! 🚀
```

---

**Need help?** Check `COMPLETE_FIXES_SUMMARY.md` for detailed explanations.

