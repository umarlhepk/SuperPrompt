-- Migration: Rename "Trial" plan to "Free" 
-- Keeps: Free (was Trial), Starter, Plus, Pro
-- Date: 2024-12-01

-- 1. Update existing subscriptions: rename Trial to Free
UPDATE subscriptions 
SET plan_name = 'Free' 
WHERE plan_name IN ('Trial', 'trial');

-- 2. Rename Trial plan to Free in plans table
UPDATE plans 
SET name = 'Free' 
WHERE name = 'Trial';

-- 3. Upsert Free plan (in case it doesn't exist)
INSERT INTO plans (name, price, prompt_limit, template_limit, support, features, duration_days) 
VALUES (
  'Free', 
  0, 
  50, 
  0, 
  'Community support', 
  '["Basic AI access", "1 integration"]',
  NULL
)
ON CONFLICT (name) DO UPDATE SET 
  price = EXCLUDED.price,
  prompt_limit = EXCLUDED.prompt_limit,
  template_limit = EXCLUDED.template_limit,
  support = EXCLUDED.support,
  features = EXCLUDED.features,
  duration_days = EXCLUDED.duration_days;

-- 4. Ensure Starter plan exists
INSERT INTO plans (name, price, prompt_limit, template_limit, support, features) 
VALUES (
  'Starter', 
  9.99, 
  200, 
  2, 
  'Email support', 
  '["Basic dashboard", "Usage analytics", "Unlimited integrations"]'
)
ON CONFLICT (name) DO NOTHING;

-- 5. Ensure Plus plan exists
INSERT INTO plans (name, price, prompt_limit, template_limit, support, features) 
VALUES (
  'Plus', 
  24.99, 
  600, 
  4, 
  'Priority email support', 
  '["Advanced AI Models", "Unlimited Integrations", "Export capabilities", "API access"]'
)
ON CONFLICT (name) DO NOTHING;

-- 6. Ensure Pro plan exists
INSERT INTO plans (name, price, prompt_limit, template_limit, support, features) 
VALUES (
  'Pro', 
  39.99, 
  1200, 
  8, 
  'Live chat + priority email', 
  '["All Plus features", "Custom integrations", "White-label options"]'
)
ON CONFLICT (name) DO NOTHING;

-- 7. Add integration_limit column to plans if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'plans' AND column_name = 'integration_limit'
  ) THEN
    ALTER TABLE plans ADD COLUMN integration_limit INTEGER DEFAULT -1;
  END IF;
END $$;

-- 8. Update integration limits
UPDATE plans SET integration_limit = 1 WHERE name = 'Free';
UPDATE plans SET integration_limit = -1 WHERE name IN ('Starter', 'Plus', 'Pro'); -- -1 means unlimited

-- 9. Add Stripe columns to subscriptions if not exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'subscriptions' AND column_name = 'stripe_customer_id'
  ) THEN
    ALTER TABLE subscriptions ADD COLUMN stripe_customer_id TEXT;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'subscriptions' AND column_name = 'stripe_subscription_id'
  ) THEN
    ALTER TABLE subscriptions ADD COLUMN stripe_subscription_id TEXT;
  END IF;
END $$;

-- 10. Create index on stripe_customer_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id 
ON subscriptions(stripe_customer_id);

-- 11. Delete old "Trial" plan if it still exists (after migration)
DELETE FROM plans WHERE name = 'Trial';
