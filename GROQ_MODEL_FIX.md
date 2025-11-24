# ✅ Groq Model Fix

## The Issue
Requests were failing with **400 Error** because the model `llama-3.1-70b-versatile` was decommissioned by Groq.

## The Fix
Updated the `PLAN_CONFIG` in `ai-proxy` Edge Function to use the new supported model:
- **Old:** `llama-3.1-70b-versatile`
- **New:** `llama-3.3-70b-versatile`

## Verification
1. **Reload Extension:** To be safe (though not strictly required).
2. **Test Global Trigger:** Try refining a prompt.
3. **Check Logs:** You should see `✅ Request successful` in the Edge Function logs.

## Note
This was a server-side fix. No changes to the extension code were needed.



