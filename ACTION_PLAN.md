# NuePrompt Production Readiness - Action Plan

## 🎯 Current Status

✅ **Step 1 Code Complete** - Portkey 401 diagnosis & fixes implemented
⏳ **Awaiting Testing** - Need to verify fixes work
⏭️ **Steps 2-10** - Ready to implement once Step 1 confirmed

---

## 🚀 Immediate Actions (Next 30 Minutes)

### 1. Test the Portkey Fix

```bash
# Terminal 1: Deploy diagnostic
cd /Users/mac/Desktop/SuperPrompt
supabase functions deploy diagnose-portkey

# Terminal 2: Run diagnostic
curl -X POST \
  https://senpipxiwgpigxtxrfem.supabase.co/functions/v1/diagnose-portkey \
  -H "apikey: YOUR_ANON_KEY"
```

**Expected Result:** JSON showing which header format works

### 2. Test Global Trigger

1. Load extension in Chrome (`chrome://extensions/`)
2. Sign in through extension popup
3. Go to ChatGPT (https://chat.openai.com)
4. Type some text
5. Click Global Trigger icon (or use hotkey)
6. **Check console for:**
   - ✅ "Using virtual key: vk-..."
   - ✅ "Request complete"
   - ❌ NO "401" errors

### 3. If Still Failing

Check browser console output and share:
- The exact error message
- The virtual key format (first 15 chars)
- The Portkey response

---

## 📋 Full Implementation Plan (1-2 Days)

### Day 1 Morning: Fix & Harden Core (4-5 hours)

**Step 1: Portkey 401 Fix** ✅ DONE
- [x] Enhanced virtual key creation
- [x] Fixed client headers
- [x] Added validation & error recovery
- [ ] **TEST & VERIFY** ← YOU ARE HERE

**Step 2: Virtual Key Safety** (2 hours)
- [ ] Add VK TTL enforcement (45-60 min)
- [ ] Add per-VK rate limits (3-5 req/min)
- [ ] Add model scoping by plan
- [ ] Add auto-fail on repeated errors
- [ ] Document safety measures

**Step 3: Rate Limiting** (1-2 hours)
- [ ] Implement per-user limits (3 req/10sec)
- [ ] Add plan-based limits (Free: 50/hr, Pro: 200/hr)
- [ ] Add global safety cap
- [ ] Add rate limit error messages

### Day 1 Afternoon: Quotas & UX (3-4 hours)

**Step 4: Quotas & Plans** (2 hours)
- [ ] Define Free plan (30 prompts/month, Groq model)
- [ ] Define Paid plans (OpenAI models, higher quotas)
- [ ] Add quota checking before API calls
- [ ] Add quota reset logic
- [ ] Test quota enforcement

**Step 5: Extension UX** (1-2 hours)
- [ ] Add debounce (300-600ms)
- [ ] Pre-fetch VK on extension load
- [ ] Show loading states
- [ ] Clean error messages
- [ ] Test user flows

### Day 2 Morning: Monitoring & Safety (3-4 hours)

**Step 6: Budget Alerts** (1 hour)
- [ ] Set up Portkey alerts ($20, $50/day)
- [ ] Set up OpenAI alerts ($200/month)
- [ ] Test alert delivery
- [ ] Document alert thresholds

**Step 7: Kill Switch** (30 min)
- [ ] Add `settings.ai_enabled` flag
- [ ] Add check in VK generation
- [ ] Test kill switch activation
- [ ] Document emergency procedure

**Step 8: Notifications** (1-2 hours)
- [ ] Wire up existing notification UI
- [ ] Add quota warnings
- [ ] Add error notifications
- [ ] Add system messages
- [ ] Test notification display

### Day 2 Afternoon: Dashboard & Polish (2-3 hours)

**Step 9: Dashboard** (2 hours)
- [ ] Show daily usage
- [ ] Show monthly usage
- [ ] Show remaining quota
- [ ] Show recent prompts (optional)
- [ ] Test dashboard data

**Step 10: Final Testing** (1 hour)
- [ ] End-to-end test all flows
- [ ] Test error scenarios
- [ ] Test quota limits
- [ ] Test kill switch
- [ ] Load test (if possible)

---

## 🎯 Success Criteria

### Must Have (Launch Blockers)
- ✅ Global Trigger works reliably (no 401s)
- ✅ Virtual keys are secure (short TTL, rate limited)
- ✅ Budget alerts configured
- ✅ Kill switch works
- ✅ Free plan enforced (30 prompts/month, Groq only)
- ✅ Paid plans work (OpenAI, higher quotas)

### Nice to Have (Post-Launch)
- Dashboard analytics
- Advanced rate limiting
- Usage history
- A/B testing different models

---

## 🚨 Risk Mitigation

### High Risk: Billing Explosion
**Mitigation:**
- ✅ Short VK TTL (45-60 min)
- ✅ Per-VK rate limits (3-5 req/min)
- ✅ Global safety cap
- ✅ Budget alerts ($20, $50/day)
- ✅ Kill switch ready

### Medium Risk: Poor UX
**Mitigation:**
- ✅ Clear error messages
- ✅ Loading states
- ✅ Quota warnings
- ✅ Debounce double-triggers

### Low Risk: Abuse
**Mitigation:**
- ✅ Require authentication
- ✅ Plan-based quotas
- ✅ Rate limiting
- ✅ Model scoping

---

## 📞 Decision Points

### If Diagnostic Shows "Master Key Required"

**Decision:** Proxy all requests through Edge Function

**Impact:**
- ✅ More secure
- ✅ Easier rate limiting
- ❌ Higher latency (+100-200ms)
- ❌ More Edge Function costs

**Action:** Implement `ai-proxy` Edge Function (2-3 hours)

### If Free Plan Abuse Detected

**Decision:** Reduce free quota or add CAPTCHA

**Impact:**
- ✅ Reduces abuse
- ❌ Worse UX for legitimate users

**Action:** Monitor usage for 1 week before deciding

---

## 📊 Metrics to Track

### Pre-Launch
- Virtual key creation success rate
- API call success rate (should be >99%)
- Average response time
- Error rate by type

### Post-Launch
- Daily active users
- Prompts per user per day
- Free → Paid conversion rate
- API costs per user
- Error rate in production

---

## ✅ Next Immediate Steps

1. **Run diagnostic** (5 min)
2. **Test Global Trigger** (5 min)
3. **If working:** Move to Step 2 (Virtual Key Safety)
4. **If failing:** Share console output for debugging

---

**Current Time Investment:** ~6 hours (diagnosis + fixes)
**Remaining Time:** ~10-12 hours (Steps 2-10)
**Total Estimate:** 16-18 hours for production-ready system

**Let's get Step 1 verified, then we'll move fast through Steps 2-10!**





