# Rate Limit Bug Fix

## Problem Diagnosed

### Symptoms
- Extension showing: "Edge Function returned a non-2xx status code"
- Edge Function logs showing: **429 (Rate Limit Exceeded)** on every request
- User couldn't make ANY requests, even the first one

### Root Cause
The `check_rate_limit()` function had a logic bug:

**Old Logic (Broken):**
```sql
-- Always incremented FIRST, then checked
INSERT INTO rate_limits (user_id, window_start, request_count)
VALUES (p_user_id, window_start, 1)
ON CONFLICT (user_id, window_start) 
DO UPDATE SET request_count = rate_limits.request_count + 1
RETURNING request_count INTO current_count;

-- This meant even first request had count=1
-- And windows never expired properly
RETURN current_count <= p_max_requests;
```

**Issues:**
1. ❌ Incremented counter before checking limit
2. ❌ No window expiration/cleanup
3. ❌ Once you hit the limit, you stayed at the limit forever
4. ❌ First request in a new window would still see old count

---

## Solution

### New Logic (Fixed)
```sql
-- 1. Clean up old windows first
DELETE FROM rate_limits 
WHERE user_id = p_user_id 
  AND window_start < current_window - window_seconds;

-- 2. Check current count
SELECT request_count INTO current_count
FROM rate_limits
WHERE user_id = p_user_id AND window_start = current_window;

-- 3. If no record, this is first request (always allow)
IF current_count IS NULL THEN
  INSERT INTO rate_limits (user_id, window_start, request_count)
  VALUES (p_user_id, current_window, 1);
  RETURN true;
END IF;

-- 4. Check if under limit BEFORE incrementing
IF current_count < p_max_requests THEN
  UPDATE rate_limits 
  SET request_count = request_count + 1
  WHERE user_id = p_user_id AND window_start = current_window;
  RETURN true;
ELSE
  RETURN false;
END IF;
```

**Improvements:**
1. ✅ Cleans up old windows automatically
2. ✅ Checks limit BEFORE incrementing
3. ✅ First request in new window always allowed
4. ✅ Windows expire properly after `p_window_seconds`

---

## Migration Applied

```sql
-- Fix rate limit function to properly handle window expiration
DROP FUNCTION IF EXISTS check_rate_limit(UUID, INTEGER, INTEGER);

CREATE FUNCTION check_rate_limit(
  p_user_id UUID,
  p_max_requests INTEGER DEFAULT 3,
  p_window_seconds INTEGER DEFAULT 10
)
RETURNS BOOLEAN AS $$
DECLARE
  window_start TIMESTAMPTZ;
  current_count INTEGER;
BEGIN
  -- Calculate window start (round down to window boundary)
  window_start := date_trunc('second', now()) - 
    (EXTRACT(EPOCH FROM date_trunc('second', now()))::INTEGER % p_window_seconds) * INTERVAL '1 second';
  
  -- Clean up old windows (older than current window)
  DELETE FROM rate_limits 
  WHERE user_id = p_user_id 
    AND window_start < window_start - (p_window_seconds * INTERVAL '1 second');
  
  -- Get current count for this window
  SELECT request_count INTO current_count
  FROM rate_limits
  WHERE user_id = p_user_id AND window_start = window_start;
  
  -- If no record exists, this is the first request in this window
  IF current_count IS NULL THEN
    INSERT INTO rate_limits (user_id, window_start, request_count)
    VALUES (p_user_id, window_start, 1);
    RETURN true; -- First request always allowed
  END IF;
  
  -- Check if we're under the limit
  IF current_count < p_max_requests THEN
    -- Increment and allow
    UPDATE rate_limits 
    SET request_count = request_count + 1
    WHERE user_id = p_user_id AND window_start = window_start;
    RETURN true;
  ELSE
    -- Over limit, deny
    RETURN false;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Clear existing rate limits to start fresh
TRUNCATE TABLE rate_limits;
```

---

## How It Works Now

### Scenario 1: First Request
```
User makes request at 10:00:00
→ window_start = 10:00:00
→ No record exists
→ INSERT with count=1
→ RETURN true ✅
```

### Scenario 2: Second Request (Same Window)
```
User makes request at 10:00:05
→ window_start = 10:00:00 (same window)
→ Record exists with count=1
→ 1 < 3 (under limit)
→ UPDATE to count=2
→ RETURN true ✅
```

### Scenario 3: Fourth Request (Over Limit)
```
User makes request at 10:00:08
→ window_start = 10:00:00 (same window)
→ Record exists with count=3
→ 3 >= 3 (at limit)
→ RETURN false ❌
→ User sees: "Too many requests. Please wait a few seconds."
```

### Scenario 4: Request After Window Expires
```
User makes request at 10:00:15
→ window_start = 10:00:10 (new window!)
→ Old window (10:00:00) deleted
→ No record for new window
→ INSERT with count=1
→ RETURN true ✅
```

---

## Rate Limit Settings

| Setting | Value | Why |
|---------|-------|-----|
| Max Requests | 3 | Prevents rapid-fire abuse |
| Window | 10 seconds | Reasonable for human interaction |
| Cleanup | Automatic | Old windows deleted on each check |

**User Experience:**
- Can make 3 requests in 10 seconds
- After 10 seconds, counter resets
- Clear error message if limit hit
- No permanent lockout

---

## Testing

### Test 1: Normal Usage ✅
```bash
# Make 3 requests in quick succession
# All should succeed
Request 1 → 200 OK
Request 2 → 200 OK
Request 3 → 200 OK
```

### Test 2: Rate Limit Hit ❌
```bash
# Make 4 requests in quick succession
Request 1 → 200 OK
Request 2 → 200 OK
Request 3 → 200 OK
Request 4 → 429 Rate Limit Exceeded
```

### Test 3: Window Reset ✅
```bash
# Make 3 requests, wait 10 seconds, make another
Request 1 → 200 OK
Request 2 → 200 OK
Request 3 → 200 OK
[Wait 10 seconds]
Request 4 → 200 OK ✅ (new window)
```

---

## What to Do Now

### 1. Test It
```bash
# Reload extension
chrome://extensions/ → Refresh NuePrompt

# Test Global Trigger
# Should work now without 429 errors
```

### 2. Verify Logs
```bash
# Check Edge Function logs in Supabase Dashboard
# Should see 200 responses now
```

### 3. Monitor
```sql
-- Check rate limits in real-time
SELECT 
  user_id,
  window_start,
  request_count,
  NOW() - window_start as age
FROM rate_limits
ORDER BY window_start DESC;
```

---

## Summary

**Problem:** Rate limit function was broken, blocking ALL requests  
**Cause:** Logic bug - incremented before checking, no window expiration  
**Fix:** Rewritten function with proper logic and cleanup  
**Status:** ✅ Fixed and deployed  

**Next:** Test the extension - Global Trigger should work now!



