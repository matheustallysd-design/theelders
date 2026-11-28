-- Run using psql -v ON_ERROR_STOP=1 -f src/test/role-checks.sql.
-- No persisted rows are modified; the transaction always rolls back.
BEGIN;
SELECT set_config('test.admin_id', (SELECT user_id::text FROM public.user_roles WHERE role = 'admin' ORDER BY user_id LIMIT 1), true);
SELECT set_config('test.second_admin_id', (SELECT user_id::text FROM public.user_roles WHERE role = 'admin' ORDER BY user_id OFFSET 1 LIMIT 1), true);
SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-000000000001', 'role', 'authenticated')::text, true);
DO $$ BEGIN
  IF public.has_role(current_setting('test.admin_id')::uuid, 'admin') THEN
    RAISE EXCEPTION 'A reader can discover another account administrator role';
  END IF;
  IF public.has_role('00000000-0000-0000-0000-000000000001', 'admin') THEN
    RAISE EXCEPTION 'A reader incorrectly becomes an administrator';
  END IF;
END $$;
SELECT set_config('request.jwt.claims', json_build_object('sub', current_setting('test.admin_id'), 'role', 'authenticated')::text, true);
DO $$ BEGIN
  IF NOT public.has_role(current_setting('test.admin_id')::uuid, 'admin') THEN
    RAISE EXCEPTION 'An administrator cannot check their own role';
  END IF;
  IF NOT public.has_role(current_setting('test.second_admin_id')::uuid, 'admin') THEN
    RAISE EXCEPTION 'An administrator cannot manage another administrator';
  END IF;
END $$;
DO $$ BEGIN
  IF has_function_privilege('anon', 'public.has_role(uuid,public.app_role)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Visitors can call role checks';
  END IF;
END $$;
ROLLBACK;