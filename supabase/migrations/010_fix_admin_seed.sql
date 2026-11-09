-- Migration 010: Recreate admin user with all fields required by modern Supabase Auth.
-- Fixes "Database error querying schema" on sign-in caused by missing token columns
-- and the `email` column in auth.identities (added to hosted Supabase in late 2024).
-- Safe to re-run: deletes and recreates admin@localhost.

DO $$
DECLARE
  v_admin_id uuid;
  v_has_is_anonymous boolean;
  v_has_identities_email boolean;
BEGIN
  -- Remove existing admin@localhost so we can recreate it cleanly
  SELECT id INTO v_admin_id FROM auth.users WHERE email = 'admin@localhost';

  IF v_admin_id IS NOT NULL THEN
    DELETE FROM auth.identities WHERE user_id = v_admin_id;
    DELETE FROM auth.sessions   WHERE user_id = v_admin_id;
    DELETE FROM auth.users      WHERE id      = v_admin_id;
    RAISE NOTICE 'Removed stale admin user, recreating…';
  END IF;

  v_admin_id := gen_random_uuid();

  -- Detect whether newer columns exist so this migration works on any Supabase version
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'auth' AND table_name = 'users' AND column_name = 'is_anonymous'
  ) INTO v_has_is_anonymous;

  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'auth' AND table_name = 'identities' AND column_name = 'email'
  ) INTO v_has_identities_email;

  -- Insert auth.users — all token/status columns populated so GoTrue doesn't error
  IF v_has_is_anonymous THEN
    EXECUTE format($sql$
      INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password,
        email_confirmed_at,
        confirmation_token, recovery_token,
        email_change_token_new, email_change_token_current,
        reauthentication_token, phone_change_token,
        raw_app_meta_data, raw_user_meta_data,
        is_super_admin, is_sso_user, is_anonymous,
        created_at, updated_at
      ) VALUES (
        %L, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'admin@localhost',
        extensions.crypt('admin', extensions.gen_salt('bf', 10)),
        now(),
        '', '', '', '', '', '',
        '{"provider":"email","providers":["email"],"role":"admin","must_change_password":true}',
        '{}',
        false, false, false,
        now(), now()
      )
    $sql$, v_admin_id);
  ELSE
    EXECUTE format($sql$
      INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password,
        email_confirmed_at,
        confirmation_token, recovery_token,
        email_change_token_new, email_change_token_current,
        reauthentication_token, phone_change_token,
        raw_app_meta_data, raw_user_meta_data,
        is_super_admin, is_sso_user,
        created_at, updated_at
      ) VALUES (
        %L, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'admin@localhost',
        extensions.crypt('admin', extensions.gen_salt('bf', 10)),
        now(),
        '', '', '', '', '', '',
        '{"provider":"email","providers":["email"],"role":"admin","must_change_password":true}',
        '{}',
        false, false,
        now(), now()
      )
    $sql$, v_admin_id);
  END IF;

  -- Insert auth.identities — include email column if it exists
  IF v_has_identities_email THEN
    EXECUTE format($sql$
      INSERT INTO auth.identities (
        id, user_id, identity_data, provider, provider_id,
        email,
        last_sign_in_at, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), %L,
        jsonb_build_object('sub',%L,'email','admin@localhost','email_verified',true,'provider','email'),
        'email', 'admin@localhost',
        'admin@localhost',
        now(), now(), now()
      )
    $sql$, v_admin_id, v_admin_id::text);
  ELSE
    EXECUTE format($sql$
      INSERT INTO auth.identities (
        id, user_id, identity_data, provider, provider_id,
        last_sign_in_at, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), %L,
        jsonb_build_object('sub',%L,'email','admin@localhost','email_verified',true,'provider','email'),
        'email', 'admin@localhost',
        now(), now(), now()
      )
    $sql$, v_admin_id, v_admin_id::text);
  END IF;

  RAISE NOTICE 'Admin user created: admin@localhost / admin (must change password on first login)';
END $$;
