CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT auth.uid() = _user_id
     AND EXISTS (
       SELECT 1
       FROM public.user_roles
       WHERE user_id = _user_id
         AND role = _role
     );
$function$;

REVOKE ALL ON FUNCTION public.has_role(UUID, public.app_role)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role)
  TO authenticated;

REVOKE ALL ON TABLE public.user_roles
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.user_roles TO authenticated;

DROP TRIGGER IF EXISTS bootstrap_ayden_health_admin_after_auth_write
  ON auth.users;
DROP FUNCTION IF EXISTS public.bootstrap_ayden_health_admin();

-- Admin roles must be provisioned by a trusted operator for a verified Auth user UUID.
