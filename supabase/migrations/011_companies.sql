-- Migration 011: Companies + per-company branding (name, logo)
--
-- The portal is operated by a company (default: Atlas Apartments). Each company
-- can upload one logo; files live in the public `company-logos` storage bucket
-- under `<company_id>/logo-<timestamp>.<ext>` and the path is stored in
-- companies.logo_path. Logo format and dimensions are validated by the app
-- (see lib/branding/logo-spec.ts).

CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  is_default BOOLEAN NOT NULL DEFAULT false,
  logo_path TEXT,
  logo_updated_at TIMESTAMPTZ,
  website TEXT,
  support_email TEXT,
  support_phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Exactly one default company per deployment
CREATE UNIQUE INDEX IF NOT EXISTS companies_single_default_idx
  ON public.companies (is_default) WHERE is_default;

DROP TRIGGER IF EXISTS companies_updated_at ON public.companies;
CREATE TRIGGER companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Companies are viewable by everyone" ON public.companies;
CREATE POLICY "Companies are viewable by everyone"
  ON public.companies FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Companies are manageable by admins" ON public.companies;
CREATE POLICY "Companies are manageable by admins"
  ON public.companies FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Properties belong to a company
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS properties_company_id_idx ON public.properties (company_id);

-- Seed the default company and attach existing properties to it
INSERT INTO public.companies (name, slug, is_default)
SELECT 'Atlas Apartments', 'atlas-apartments', true
WHERE NOT EXISTS (SELECT 1 FROM public.companies WHERE is_default);

UPDATE public.properties
SET company_id = (SELECT id FROM public.companies WHERE is_default LIMIT 1)
WHERE company_id IS NULL;

-- ─── Storage: public bucket for company logos ────────────────────────────────

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'company-logos',
  'company-logos',
  true,
  524288, -- 512 KB
  ARRAY['image/png', 'image/svg+xml', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Company logos are publicly readable" ON storage.objects;
CREATE POLICY "Company logos are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'company-logos');

DROP POLICY IF EXISTS "Admins manage company logos" ON storage.objects;
CREATE POLICY "Admins manage company logos"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'company-logos' AND public.is_admin())
  WITH CHECK (bucket_id = 'company-logos' AND public.is_admin());
