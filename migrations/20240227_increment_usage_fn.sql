-- Increment prompt usage safely, create if not exists
CREATE OR REPLACE FUNCTION public.increment_prompt_usage(p_user_id uuid, p_increment int DEFAULT 1)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO prompt_usage(user_id, used)
  VALUES (p_user_id, p_increment)
  ON CONFLICT (user_id, cycle_start)
  DO UPDATE SET used = prompt_usage.used + EXCLUDED.used;
END;
$$; 