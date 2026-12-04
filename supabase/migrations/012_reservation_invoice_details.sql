-- Billing is a per-stay snapshot: later profile edits must not change an invoice.
ALTER TABLE public.reservations
  ADD COLUMN IF NOT EXISTS invoice_details JSONB;
COMMENT ON COLUMN public.reservations.invoice_details IS
  'Check-in invoice recipient, optional business address and optional guest names. Protected by reservation RLS.';
