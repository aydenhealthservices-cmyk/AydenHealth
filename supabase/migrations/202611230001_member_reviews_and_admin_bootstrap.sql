-- Add rating without assigning retrospective ratings to existing testimonials.
ALTER TABLE public.testimonials
  ADD COLUMN IF NOT EXISTS rating SMALLINT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.testimonials'::regclass
      AND conname = 'testimonials_rating_range'
  ) THEN
    ALTER TABLE public.testimonials
      ADD CONSTRAINT testimonials_rating_range
      CHECK (rating IS NULL OR rating BETWEEN 1 AND 5);
  END IF;
END;
$$;

-- Members may supply a rating on insertion, but cannot edit a review's rating
-- after submission. Existing testimonial consent, approval, and ownership RLS
-- policies continue to govern visibility and moderation.
GRANT INSERT (rating) ON public.testimonials TO authenticated;
GRANT SELECT (rating) ON public.testimonials TO anon, authenticated;
GRANT SELECT (status, display_consent) ON public.testimonials TO anon;

-- Role assignment is exclusively database-controlled; authenticated users can
-- read their own role but cannot grant or alter any role from the browser.
REVOKE ALL ON TABLE public.user_roles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.user_roles TO authenticated;

-- Admin roles must be provisioned by a trusted operator for a verified Auth user UUID.
