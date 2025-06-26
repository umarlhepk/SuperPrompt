-- Create plans table
CREATE TABLE IF NOT EXISTS plans (
  name TEXT PRIMARY KEY,
  price NUMERIC NOT NULL,
  prompt_limit INTEGER NOT NULL,
  template_limit INTEGER NOT NULL,
  support TEXT,
  features JSONB,
  duration_days INTEGER -- nullable, only for trial
);

-- Seed default plans
INSERT INTO plans (name, price, prompt_limit, template_limit, support, features, duration_days) VALUES
  ('Trial', 0, 50, 0, 'None', '["Basic access"]', 7)
ON CONFLICT (name) DO NOTHING;
INSERT INTO plans (name, price, prompt_limit, template_limit, support, features) VALUES
  ('Starter', 9.99, 200, 2, 'Email support', '["Basic dashboard", "Usage analytics"]'),
  ('Plus', 24.99, 600, 4, 'Priority email support', '["Advanced dashboard", "Export capabilities", "API access"]'),
  ('Pro', 39.99, 1200, 8, 'Live chat + priority email', '["All Plus features", "Custom integrations", "White-label options"]')
ON CONFLICT (name) DO NOTHING;

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_name TEXT REFERENCES plans(name),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  PRIMARY KEY (user_id)
);

-- Create prompt_usage table
CREATE TABLE IF NOT EXISTS prompt_usage (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cycle_start TIMESTAMP WITH TIME ZONE DEFAULT date_trunc('month', NOW()),
  used INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, cycle_start)
); 