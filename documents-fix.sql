-- ============================================================================
-- Run this in Supabase SQL Editor
-- Creates public.documents table + RLS + Storage policies for bucket 'documents'
-- ============================================================================

-- 1. Create the documents table (idempotent)
CREATE TABLE IF NOT EXISTS public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  file_path text NOT NULL,
  file_url text,
  file_type text,
  file_size bigint,
  sender_id uuid,
  sender_name text,
  sender_email text,
  receiver_name text,
  receiver_email text NOT NULL,
  status text DEFAULT 'sent',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Enable Row Level Security
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- 3. Remove any old broad/all-access policy so we can replace it with sender/receiver scoping
DROP POLICY IF EXISTS documents_public_access ON public.documents;
DROP POLICY IF EXISTS documents_select_owner_party ON public.documents;
DROP POLICY IF EXISTS documents_insert_sender ON public.documents;

-- 4. SELECT policy: only the sender or the receiver can read a document row
--    This is what makes documents sent by email appear on the receiver's page too.
CREATE POLICY documents_select_owner_party ON public.documents
  FOR SELECT TO authenticated
  USING (
    sender_email = auth.jwt()->>'email'
    OR receiver_email = auth.jwt()->>'email'
  );

-- 5. INSERT policy: only the sender can create/upload a document record
CREATE POLICY documents_insert_sender ON public.documents
  FOR INSERT TO authenticated
  WITH CHECK (
    sender_email = auth.jwt()->>'email'
  );

-- 6. Grants (table-level)
GRANT SELECT, INSERT ON public.documents TO authenticated;

-- ---------------------------------------------------------------------------
-- 7. Storage: ensure the 'documents' bucket exists (private, not public)
--    Buckets cannot be created via pure DDL in every environment, so this
--    inserts into storage.buckets idempotently.
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 8. Storage policies for bucket 'documents'
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS documents_storage_insert ON storage.objects;
DROP POLICY IF EXISTS documents_storage_select ON storage.objects;
DROP POLICY IF EXISTS documents_storage_update ON storage.objects;
DROP POLICY IF EXISTS documents_storage_delete ON storage.objects;

-- INSERT: any authenticated user can upload files into the 'documents' bucket
CREATE POLICY documents_storage_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents');

-- SELECT: only sender or receiver can download a file.
--   storage.objects.name holds the full path (e.g. uploads/123_file.pdf),
--   which matches public.documents.file_path.
CREATE POLICY documents_storage_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'documents'
    AND EXISTS (
      SELECT 1
      FROM public.documents
      WHERE file_path = storage.objects.name
        AND (
          sender_email = auth.jwt()->>'email'
          OR receiver_email = auth.jwt()->>'email'
        )
    )
  );

-- UPDATE / DELETE: bucket-scoped for authenticated users (optional, for cleanup)
CREATE POLICY documents_storage_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'documents');

CREATE POLICY documents_storage_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'documents');
