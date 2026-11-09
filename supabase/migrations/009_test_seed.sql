-- Migration 009: Test seed data for end-to-end onboarding flow
-- Booking number : TEST-2025-001
-- Last name      : Novak          (platform_pin — verified in VerifyStep)
-- Phone          : any            (platform_guest_phone is NULL → "collected" mode)
-- Check-in       : 2026-05-10
-- Check-out      : 2026-05-13
-- Safe to re-run: uses ON CONFLICT DO NOTHING.

DO $$
DECLARE
  v_property_id uuid;
BEGIN
  -- Test property (upsert by name so re-runs are safe)
  INSERT INTO public.properties (
    id, name, address, city,
    checkin_review_mode, wifi_ssid, wifi_password
  ) VALUES (
    '00000000-0000-0000-0000-000000000001'::uuid,
    'Test Apartment',
    'Testovacia 1, Bratislava',
    'Bratislava',
    'auto',
    'TestWifi',
    'testpass123'
  )
  ON CONFLICT (id) DO NOTHING;

  v_property_id := '00000000-0000-0000-0000-000000000001'::uuid;

  -- Test reservation
  INSERT INTO public.reservations (
    platform,
    platform_reservation_id,
    platform_pin,
    platform_guest_phone,
    property_id,
    check_in,
    check_out,
    status,
    adults,
    children,
    total_price,
    currency
  ) VALUES (
    'direct',
    'TEST-2025-001',
    'Novak',
    NULL,                -- any phone accepted (collected-only mode)
    v_property_id,
    '2026-05-10',
    '2026-05-13',
    'confirmed',
    2,
    0,
    270.00,
    'EUR'
  )
  ON CONFLICT (platform, platform_reservation_id) DO NOTHING;

  RAISE NOTICE 'Test seed: booking TEST-2025-001 / last name Novak ready.';
END $$;
