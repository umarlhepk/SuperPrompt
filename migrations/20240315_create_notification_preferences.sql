-- Create notification_preferences table
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE PRIMARY KEY,
  
  -- Global toggles
  email_enabled boolean DEFAULT true,
  in_app_enabled boolean DEFAULT true,
  
  -- Category specific toggles (for email)
  marketing_emails boolean DEFAULT true,
  security_emails boolean DEFAULT true, -- Ideally locked to true in UI
  billing_emails boolean DEFAULT true,
  product_updates boolean DEFAULT true,
  
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- RLS Policies
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own preferences"
  ON public.notification_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON public.notification_preferences FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON public.notification_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Trigger to update updated_at
CREATE EXTENSION IF NOT EXISTS moddatetime SCHEMA extensions;

CREATE TRIGGER handle_updated_at
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW
  EXECUTE PROCEDURE moddatetime(updated_at);

-- Function to get or create preferences (idempotent)
CREATE OR REPLACE FUNCTION get_user_preferences(p_user_id uuid)
RETURNS jsonb AS $$
DECLARE
  prefs record;
BEGIN
  -- Try to get existing prefs
  SELECT * INTO prefs FROM public.notification_preferences WHERE user_id = p_user_id;
  
  -- If not found, create defaults
  IF NOT FOUND THEN
    INSERT INTO public.notification_preferences (user_id)
    VALUES (p_user_id)
    RETURNING * INTO prefs;
  END IF;
  
  RETURN to_jsonb(prefs);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
