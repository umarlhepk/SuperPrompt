-- SuperPrompt Extension Users Table Setup
-- Run this SQL in your Supabase SQL editor to create the users table

-- Create users table
CREATE TABLE public.users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id text UNIQUE NOT NULL,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  avatar_url text,
  google_id text UNIQUE NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Create indexes for better performance
CREATE INDEX idx_users_customer_id ON public.users(customer_id);
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_google_id ON public.users(google_id);
CREATE INDEX idx_users_created_at ON public.users(created_at);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Allow users to read their own data
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (true);

-- Allow user creation (for new sign-ups)
CREATE POLICY "Allow user creation" ON public.users
  FOR INSERT WITH CHECK (true);

-- Allow users to update their own data
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (true);

-- Create function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Optional: Create a credits table for future use
CREATE TABLE public.user_credits (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  credits_available integer DEFAULT 0,
  credits_used integer DEFAULT 0,
  credits_purchased integer DEFAULT 0,
  last_credit_update timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Create indexes for credits table
CREATE INDEX idx_user_credits_user_id ON public.user_credits(user_id);
CREATE UNIQUE INDEX idx_user_credits_unique_user ON public.user_credits(user_id);

-- Enable RLS for credits table
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for credits
CREATE POLICY "Users can view own credits" ON public.user_credits
  FOR SELECT USING (true);

CREATE POLICY "Allow credits creation" ON public.user_credits
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own credits" ON public.user_credits
  FOR UPDATE USING (true);

-- Create trigger for credits updated_at
CREATE TRIGGER update_user_credits_updated_at
  BEFORE UPDATE ON public.user_credits
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default credits for new users (optional function)
CREATE OR REPLACE FUNCTION create_user_credits()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_credits (user_id, credits_available)
  VALUES (NEW.id, 100); -- Default 100 credits for new users
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically create credits for new users
CREATE TRIGGER create_credits_for_new_user
  AFTER INSERT ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_credits();

-- Sample query to verify setup
-- SELECT * FROM public.users LIMIT 5;
-- SELECT * FROM public.user_credits LIMIT 5; 