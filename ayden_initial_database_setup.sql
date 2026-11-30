BEGIN;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

CREATE TYPE public.app_role AS ENUM ('admin', 'moderator');
GRANT USAGE ON TYPE public.app_role TO authenticated, service_role;

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  newsletter_opt_in BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  CONSTRAINT user_roles_user_id_role_key UNIQUE (user_id, role)
);

CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  service_name TEXT,
  story TEXT NOT NULL,
  rating SMALLINT,
  display_consent BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT testimonials_rating_range
    CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
  CONSTRAINT testimonials_status_allowed
    CHECK (status IN ('pending', 'approved', 'rejected')),
  CONSTRAINT testimonials_story_length
    CHECK (char_length(btrim(story)) BETWEEN 10 AND 2000),
  CONSTRAINT testimonials_service_name_length
    CHECK (service_name IS NULL OR char_length(service_name) <= 120),
  CONSTRAINT testimonials_approved_requires_consent
    CHECK (status <> 'approved' OR display_consent = true)
);

CREATE INDEX profiles_created_at_idx
  ON public.profiles (created_at DESC);

CREATE INDEX testimonials_user_created_at_idx
  ON public.testimonials (user_id, created_at DESC);

CREATE INDEX testimonials_public_created_at_idx
  ON public.testimonials (status, display_consent, created_at DESC);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.set_updated_at()
  FROM PUBLIC, anon, authenticated;

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER testimonials_set_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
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

CREATE FUNCTION public.create_client_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  metadata_newsletter_opt_in BOOLEAN;
BEGIN
  metadata_newsletter_opt_in :=
    lower(COALESCE(NEW.raw_user_meta_data ->> 'newsletter_opt_in', 'false')) = 'true';

  INSERT INTO public.profiles (
    id,
    email,
    display_name,
    phone,
    newsletter_opt_in
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(
      NULLIF(btrim(NEW.raw_user_meta_data ->> 'display_name'), ''),
      NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
      NULLIF(btrim(NEW.raw_user_meta_data ->> 'name'), ''),
      ''
    ),
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'phone'), ''),
    metadata_newsletter_opt_in
  )
  ON CONFLICT (id)
  DO UPDATE SET email = EXCLUDED.email;

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.create_client_profile()
  FROM PUBLIC, anon, authenticated;

CREATE TRIGGER create_client_profile_after_auth_write
  AFTER INSERT OR UPDATE OF email ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.create_client_profile();

REVOKE ALL ON TABLE public.profiles
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.user_roles
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.testimonials
  FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.profiles TO service_role;
GRANT ALL ON TABLE public.user_roles TO service_role;
GRANT ALL ON TABLE public.testimonials TO service_role;

GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (display_name, phone, newsletter_opt_in)
  ON TABLE public.profiles TO authenticated;

GRANT SELECT ON TABLE public.user_roles TO authenticated;

GRANT SELECT (
  id,
  display_name,
  service_name,
  story,
  rating,
  display_consent,
  status,
  created_at
) ON TABLE public.testimonials TO anon;

GRANT SELECT (
  id,
  user_id,
  display_name,
  service_name,
  story,
  rating,
  display_consent,
  status,
  created_at,
  updated_at
) ON TABLE public.testimonials TO authenticated;

GRANT INSERT (
  user_id,
  display_name,
  service_name,
  story,
  rating,
  display_consent
) ON TABLE public.testimonials TO authenticated;

GRANT UPDATE (
  display_name,
  service_name,
  story,
  display_consent,
  status
) ON TABLE public.testimonials TO authenticated;

GRANT DELETE ON TABLE public.testimonials TO authenticated;

CREATE POLICY profiles_select_own_or_admin
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

CREATE POLICY profiles_update_own
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY user_roles_select_own_or_admin
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

CREATE POLICY testimonials_select_public_approved_consented
  ON public.testimonials
  FOR SELECT
  TO anon, authenticated
  USING (status = 'approved' AND display_consent = true);

CREATE POLICY testimonials_select_own
  ON public.testimonials
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY testimonials_select_admin
  ON public.testimonials
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY testimonials_insert_own_pending
  ON public.testimonials
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
    AND rating IS NOT NULL
  );

CREATE POLICY testimonials_update_own_pending
  ON public.testimonials
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    AND status = 'pending'
  )
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
  );

CREATE POLICY testimonials_update_admin
  ON public.testimonials
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    AND (status <> 'approved' OR display_consent = true)
  );

CREATE POLICY testimonials_delete_admin
  ON public.testimonials
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

COMMIT;
