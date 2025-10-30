-- Create virtual_keys table for storing Portkey virtual key metadata
CREATE TABLE IF NOT EXISTS virtual_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  portkey_key_id TEXT NOT NULL, -- Portkey's internal key ID
  virtual_key TEXT NOT NULL UNIQUE, -- The actual virtual key returned by Portkey
  provider TEXT NOT NULL, -- 'openai', 'anthropic', 'google'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  usage_limit INTEGER, -- Max requests allowed with this key
  usage_count INTEGER DEFAULT 0, -- Current usage count
  is_active BOOLEAN DEFAULT TRUE,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Create index for faster lookups
CREATE INDEX idx_virtual_keys_user_id ON virtual_keys(user_id);
CREATE INDEX idx_virtual_keys_virtual_key ON virtual_keys(virtual_key);
CREATE INDEX idx_virtual_keys_expires_at ON virtual_keys(expires_at);

-- Create usage_logs table for detailed usage tracking
CREATE TABLE IF NOT EXISTS usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  virtual_key TEXT,
  tokens_used INTEGER DEFAULT 0,
  model TEXT,
  provider TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Create index for faster queries
CREATE INDEX idx_usage_logs_user_id ON usage_logs(user_id);
CREATE INDEX idx_usage_logs_created_at ON usage_logs(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE virtual_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for virtual_keys
-- Users can only see their own virtual keys
CREATE POLICY "Users can view own virtual keys"
  ON virtual_keys
  FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can insert virtual keys (via Edge Function)
CREATE POLICY "Service role can insert virtual keys"
  ON virtual_keys
  FOR INSERT
  WITH CHECK (true); -- Edge Function uses service role

-- Only service role can update virtual keys
CREATE POLICY "Service role can update virtual keys"
  ON virtual_keys
  FOR UPDATE
  USING (true);

-- RLS Policies for usage_logs
-- Users can only see their own usage logs
CREATE POLICY "Users can view own usage logs"
  ON usage_logs
  FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can insert usage logs
CREATE POLICY "Service role can insert usage logs"
  ON usage_logs
  FOR INSERT
  WITH CHECK (true);

-- Function to cleanup expired virtual keys
CREATE OR REPLACE FUNCTION cleanup_expired_virtual_keys()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE virtual_keys
  SET is_active = false
  WHERE expires_at < NOW() AND is_active = true;
END;
$$;

-- Comment on tables
COMMENT ON TABLE virtual_keys IS 'Stores Portkey virtual keys for secure API access';
COMMENT ON TABLE usage_logs IS 'Detailed logs of AI API usage for analytics';

