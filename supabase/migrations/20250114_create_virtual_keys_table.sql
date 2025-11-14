-- Create virtual_keys table for storing virtual key metadata
CREATE TABLE IF NOT EXISTS virtual_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  portkey_key_id TEXT NOT NULL,
  virtual_key TEXT NOT NULL,
  provider TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  usage_limit INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  last_used_at TIMESTAMP WITH TIME ZONE,
  total_requests INTEGER DEFAULT 0,
  CONSTRAINT unique_portkey_key UNIQUE (portkey_key_id)
);

-- Create index for faster lookups by user
CREATE INDEX IF NOT EXISTS idx_virtual_keys_user_id ON virtual_keys(user_id);

-- Create index for active keys lookup
CREATE INDEX IF NOT EXISTS idx_virtual_keys_active ON virtual_keys(user_id, is_active, expires_at);

-- Enable RLS
ALTER TABLE virtual_keys ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only read their own virtual keys
CREATE POLICY "Users can read own virtual keys"
  ON virtual_keys
  FOR SELECT
  USING (auth.uid() = user_id);

-- Service role can do everything (used by Edge Functions)
CREATE POLICY "Service role has full access"
  ON virtual_keys
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

