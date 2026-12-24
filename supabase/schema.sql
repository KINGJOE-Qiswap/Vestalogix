CREATE TABLE IF NOT EXISTS public.shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid,
  sender_name text,
  sender_phone text,
  sender_address text,
  sender_email text,
  receiver_name text,
  receiver_phone text,
  receiver_address text,
  receiver_email text,
  origin text,
  destination text,
  weight numeric,
  weight_kg numeric,
  type text,
  shipment_type text,
  status text,
  tracking_number text,
  tracking_id text,
  declared_value numeric,
  price numeric,
  cost numeric,
  description text,
  notes text,
  pickup_address text,
  delivery_address text,
  pickup_date timestamptz,
  delivery_date timestamptz,
  courier_id uuid,
  assigned_courier text,
  courier_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS id uuid DEFAULT gen_random_uuid();
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS sender_id uuid;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS sender_name text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS sender_phone text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS sender_address text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS sender_email text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS receiver_name text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS receiver_phone text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS receiver_address text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS receiver_email text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS origin text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS destination text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS weight numeric;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS weight_kg numeric;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS type text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS shipment_type text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS status text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS tracking_number text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS tracking_id text;
-- Backfill existing shipments: set tracking_number = tracking_id where tracking_number is null
UPDATE public.shipments SET tracking_number = tracking_id WHERE tracking_number IS NULL AND tracking_id IS NOT NULL;
-- Unique constraint on tracking_number (one VES code per shipment)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'shipments_tracking_number_unique'
      AND conrelid = 'public.shipments'::regclass
  ) THEN
    ALTER TABLE public.shipments
      ADD CONSTRAINT shipments_tracking_number_unique UNIQUE (tracking_number);
  END IF;
END;
$$;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS declared_value numeric;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS price numeric;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS cost numeric;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS notes text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS pickup_address text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS delivery_address text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS pickup_date timestamptz;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS delivery_date timestamptz;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS courier_id uuid;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS assigned_courier text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS courier_name text;
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

ALTER TABLE public.shipments ALTER COLUMN id SET DEFAULT gen_random_uuid();
UPDATE public.shipments SET id = gen_random_uuid() WHERE id IS NULL;
ALTER TABLE public.shipments ALTER COLUMN id SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS shipments_id_unique_idx ON public.shipments (id);

CREATE TABLE IF NOT EXISTS public.tracking_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  tracking_id text,
  status text,
  location text,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.tracking_events ADD COLUMN IF NOT EXISTS id uuid DEFAULT gen_random_uuid();
ALTER TABLE public.tracking_events ADD COLUMN IF NOT EXISTS shipment_id uuid;
ALTER TABLE public.tracking_events ADD COLUMN IF NOT EXISTS tracking_id text;
ALTER TABLE public.tracking_events ADD COLUMN IF NOT EXISTS status text;
ALTER TABLE public.tracking_events ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE public.tracking_events ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.tracking_events ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'tracking_events_shipment_id_fkey'
      AND conrelid = 'public.tracking_events'::regclass
  ) THEN
    ALTER TABLE public.tracking_events
      ADD CONSTRAINT tracking_events_shipment_id_fkey
      FOREIGN KEY (shipment_id) REFERENCES public.shipments(id) ON DELETE CASCADE;
  END IF;
END;
$$;

ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracking_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS shipments_public_access ON public.shipments;
CREATE POLICY shipments_public_access ON public.shipments
  FOR ALL TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS tracking_events_public_access ON public.tracking_events;
CREATE POLICY tracking_events_public_access ON public.tracking_events
  FOR ALL TO anon, authenticated
  USING (true)
  WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.shipments TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tracking_events TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  subject text,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS contacts_public_insert ON public.contacts;
CREATE POLICY contacts_public_insert ON public.contacts
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS contacts_public_select ON public.contacts;
CREATE POLICY contacts_public_select ON public.contacts
  FOR SELECT TO authenticated
  USING (true);

GRANT SELECT, INSERT ON public.contacts TO anon, authenticated;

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

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS documents_public_access ON public.documents;
CREATE POLICY documents_public_access ON public.documents
  FOR ALL TO anon, authenticated
  USING (true)
  WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.documents TO anon, authenticated;

-- NOTE: Supabase Storage buckets cannot be created via SQL.
-- Create a (public) bucket named 'documents' in Supabase Storage for
-- upload/download in src/pages/documents.jsx to work.
