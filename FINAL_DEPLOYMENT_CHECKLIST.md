# 🚀 Final Deployment Checklist

## Pre-Deployment

### 1. Environment Variables
- [ ] `PORTKEY_API_KEY` set in Supabase Edge Functions
- [ ] `OPENAI_API_KEY` set in Supabase Edge Functions
- [ ] `GROQ_API_KEY` set in Supabase Edge Functions
- [ ] `SUPABASE_URL` in `.env` and extension config
- [ ] `SUPABASE_ANON_KEY` in `.env` and extension config

### 2. Database Setup
- [ ] All migrations applied (`supabase db push`)
- [ ] `check_rate_limit` function exists
- [ ] `cleanup_expired_virtual_keys` function exists
- [ ] `increment_usage` function exists
- [ ] RLS policies enabled on all tables
- [ ] Test data cleaned up

### 3. Edge Functions
- [ ] `ai-proxy` deployed (version 8+)
- [ ] `get-temp-key` deployed
- [ ] `budget-monitor` deployed (optional)
- [ ] All functions returning 200 OK on health check

### 4. Extension Build
- [ ] `npm run build` completes without errors
- [ ] No linter errors
- [ ] No TypeScript errors
- [ ] `.output/chrome-mv3` folder exists

---

## Deployment

### 1. Deploy Edge Functions
```bash
cd /Users/mac/Desktop/SuperPrompt
supabase functions deploy ai-proxy
supabase functions deploy get-temp-key
supabase functions deploy budget-monitor  # Optional
```

### 2. Verify Edge Functions
```bash
# Test ai-proxy
curl -X POST https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/ai-proxy \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"test"}]}'

# Should return 200 or 401 (if JWT invalid)
```

### 3. Load Extension
1. Open `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select `.output/chrome-mv3`
5. Verify extension loads without errors

---

## Testing

### 1. Authentication
- [ ] Click "Sign in with Google"
- [ ] Verify OAuth popup opens
- [ ] Complete sign-in flow
- [ ] Verify user profile appears in popup
- [ ] Check Chrome storage has session

### 2. Prompt Refinement
- [ ] Open ChatGPT or any text input
- [ ] Type some text
- [ ] Press `Ctrl+Shift+Space` (or `Cmd+Shift+Space` on Mac)
- [ ] Verify loading spinner appears
- [ ] Verify refined prompt is inserted
- [ ] Check console for no errors

### 3. Rate Limiting
- [ ] Trigger prompt refinement 4+ times rapidly
- [ ] Verify rate limit error appears
- [ ] Wait 10 seconds
- [ ] Verify next request succeeds

### 4. Quota Enforcement
- [ ] Check current usage in Dashboard
- [ ] If near limit, trigger refinement
- [ ] Verify quota warning notification appears
- [ ] If at limit, verify quota exceeded error

### 5. Notifications
- [ ] Click bell icon in popup
- [ ] Verify notification center opens
- [ ] Check for quota warnings (if applicable)
- [ ] Mark notification as read
- [ ] Verify unread count updates

### 6. Dashboard
- [ ] Navigate to Dashboard tab
- [ ] Verify usage stats display correctly
- [ ] Check "Today" usage
- [ ] Check "This Month" usage
- [ ] Verify recent activity list shows last prompts
- [ ] Check token counts are formatted

### 7. Error Handling
- [ ] Sign out
- [ ] Try to trigger refinement
- [ ] Verify "Please sign in" error appears
- [ ] Sign back in
- [ ] Verify refinement works again

---

## Post-Deployment

### 1. Monitoring
- [ ] Set up budget monitoring cron job (hourly)
- [ ] Configure email/Slack for budget alerts
- [ ] Monitor Edge Function logs for errors
- [ ] Check database for rate limit violations

### 2. Analytics
- [ ] Track daily active users
- [ ] Monitor prompt usage trends
- [ ] Check token consumption
- [ ] Analyze error rates

### 3. User Feedback
- [ ] Collect user feedback on UX
- [ ] Monitor support requests
- [ ] Track feature requests
- [ ] Measure user satisfaction

---

## Rollback Plan

If issues arise:

### 1. Disable AI Services
```sql
UPDATE system_settings
SET value = '{"enabled": false}'
WHERE key = 'ai_enabled';
```

### 2. Revert Edge Function
```bash
# Deploy previous version
supabase functions deploy ai-proxy --version 7
```

### 3. Notify Users
- Update extension popup with maintenance message
- Send notification to all users
- Post on social media/status page

---

## Success Criteria

- [ ] 0 Portkey 401 errors
- [ ] < 1% rate limit errors
- [ ] < 5% quota exceeded errors
- [ ] 100% VK success rate
- [ ] < 500ms avg response time
- [ ] No critical bugs reported
- [ ] Positive user feedback

---

## Next Steps

After successful deployment:
1. Monitor for 24 hours
2. Collect user feedback
3. Iterate on UX improvements
4. Plan next features
5. Scale infrastructure as needed

---

**Ready to launch!** 🚀
