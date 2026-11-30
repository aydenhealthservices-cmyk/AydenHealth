-- Remove email-based automatic admin promotion from previously applied migrations.
DROP TRIGGER IF EXISTS bootstrap_ayden_health_admin_after_auth_write
  ON auth.users;
DROP FUNCTION IF EXISTS public.bootstrap_ayden_health_admin();

-- Admin roles must be provisioned by a trusted operator for a verified Auth user UUID.
