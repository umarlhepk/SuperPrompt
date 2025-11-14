-- ========================================
-- FIX: Missing Subscriptions + RLS Issues
-- ========================================
-- This SQL fixes the CRITICAL issue found in verification:
-- 1. Creates subscriptions for existing users
-- 2. Enables RLS on critical tables
-- 3. Optimizes RLS performance
-- 4. Adds missing indexes

-- Run this in Supabase Dashboard → SQL Editor

BEGIN;

-- ========================================
-- PART 1: Create Missing Subscriptions
-- ========================================

-- Create Trial subscriptions for all existing users without subscriptions
INSERT INTO subscriptions (user_id, plan_name, started_at, expires_at)
SELECT 
  u.id,
  'Trial' as plan_name,
  NOW() as started_at,
  NOW() + INTERVAL '7 days' as expires_at
FROM auth.users u
LEFT JOIN subscriptions s ON s.user_id = u.id
WHERE s.user_id IS NULL;

-- Initialize usage tracking for all users
INSERT INTO prompt_usage (user_id, cycle_start, used)
SELECT 
  u.id,
  date_trunc('month', NOW()) as cycle_start,
  0 as used
FROM auth.users u
LEFT JOIN prompt_usage p ON p.user_id = u.id AND p.cycle_start = date_trunc('month', NOW())
WHERE p.user_id IS NULL;

-- ========================================
-- PART 2: Enable RLS on Critical Tables
-- ========================================

-- Plans table
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any (ignore errors if they don't exist)
DROP POLICY IF EXISTS "Anyone can read plans" ON plans;
DROP POLICY IF EXISTS "Service role can manage plans" ON plans;

-- Create policies
CREATE POLICY "Anyone can read plans"
  ON plans FOR SELECT
  USING (true);

CREATE POLICY "Service role can manage plans"
  ON plans FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Subscriptions table
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own subscription" ON subscriptions;
DROP POLICY IF EXISTS "Service role can manage subscriptions" ON subscriptions;

CREATE POLICY "Users can read own subscription"
  ON subscriptions FOR SELECT
  USING ((SELECT auth.uid()) = user_id);  -- Optimized with subquery

CREATE POLICY "Service role can manage subscriptions"
  ON subscriptions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Prompt Usage table
ALTER TABLE prompt_usage ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own usage" ON prompt_usage;
DROP POLICY IF EXISTS "Service role can manage usage" ON prompt_usage;

CREATE POLICY "Users can read own usage"
  ON prompt_usage FOR SELECT
  USING ((SELECT auth.uid()) = user_id);  -- Optimized with subquery

CREATE POLICY "Service role can manage usage"
  ON prompt_usage FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Customers table
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own customer data" ON customers;
DROP POLICY IF EXISTS "Service role can manage customers" ON customers;

CREATE POLICY "Users can read own customer data"
  ON customers FOR SELECT
  USING ((SELECT auth.uid()) = supabase_user_id);  -- Optimized with subquery

CREATE POLICY "Service role can manage customers"
  ON customers FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ========================================
-- PART 3: Optimize Existing RLS Policies
-- ========================================

-- Optimize virtual_keys RLS (wrap auth.uid() in subquery)
DROP POLICY IF EXISTS "Users can view own virtual keys" ON virtual_keys;
CREATE POLICY "Users can view own virtual keys"
  ON virtual_keys FOR SELECT
  USING ((SELECT auth.uid()) = user_id);

-- Optimize usage_logs RLS
DROP POLICY IF EXISTS "Users can view own usage logs" ON usage_logs;
CREATE POLICY "Users can view own usage logs"
  ON usage_logs FOR SELECT
  USING ((SELECT auth.uid()) = user_id);

-- Optimize notifications RLS (if policy exists with this name)
DROP POLICY IF EXISTS "Users can manage own notifications" ON notifications;
CREATE POLICY "Users can manage own notifications"
  ON notifications FOR ALL
  USING ((SELECT auth.uid()) = user_id);

-- ========================================
-- PART 4: Add Missing Indexes
-- ========================================

-- Index for subscriptions.plan_name foreign key
CREATE INDEX IF NOT EXISTS idx_subscriptions_plan_name ON subscriptions(plan_name);

-- ========================================
-- PART 5: Verification Queries
-- ========================================

-- Check subscriptions created
DO $$
DECLARE
  user_count INTEGER;
  sub_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO user_count FROM auth.users;
  SELECT COUNT(*) INTO sub_count FROM subscriptions;
  
  RAISE NOTICE '=== VERIFICATION RESULTS ===';
  RAISE NOTICE 'Users: %', user_count;
  RAISE NOTICE 'Subscriptions: %', sub_count;
  
  IF user_count = sub_count THEN
    RAISE NOTICE '✅ All users have subscriptions';
  ELSE
    RAISE WARNING '⚠️ Mismatch: % users but % subscriptions', user_count, sub_count;
  END IF;
END $$;

-- Show all subscriptions
SELECT 
  u.email,
  s.plan_name,
  s.started_at,
  s.expires_at,
  CASE 
    WHEN s.expires_at > NOW() THEN '✅ Active'
    WHEN s.expires_at IS NULL THEN '✅ No expiry'
    ELSE '❌ Expired'
  END as status,
  p.prompt_limit as limit,
  COALESCE(pu.used, 0) as current_usage,
  p.prompt_limit - COALESCE(pu.used, 0) as remaining
FROM auth.users u
LEFT JOIN subscriptions s ON s.user_id = u.id
LEFT JOIN plans p ON p.name = s.plan_name
LEFT JOIN prompt_usage pu ON pu.user_id = u.id AND pu.cycle_start = date_trunc('month', NOW())
ORDER BY u.email;

-- Check RLS status
SELECT 
  tablename,
  CASE 
    WHEN rowsecurity THEN '✅ Enabled'
    ELSE '❌ Disabled'
  END as rls_status
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('plans', 'subscriptions', 'prompt_usage', 'customers', 'virtual_keys', 'usage_logs', 'notifications')
ORDER BY tablename;

COMMIT;

-- ========================================
-- SUCCESS MESSAGE
-- ========================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '🎉 All fixes applied successfully!';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Review verification results above';
  RAISE NOTICE '2. Test Edge Function: get-temp-key';
  RAISE NOTICE '3. Test global trigger in extension';
  RAISE NOTICE '4. Check SUPABASE_VERIFICATION_REPORT.md';
  RAISE NOTICE '';
END $$;

