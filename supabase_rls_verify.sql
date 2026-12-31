-- ============================================================================
-- Step to Grow — Supabase RLS Verification Script (READ-ONLY / Non-Destructive)
-- Run in: Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. Confirm RLS is enabled & forced on all user-specific tables
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('user_states', 'leaderboard')
ORDER BY tablename;

-- Expected:
--   leaderboard  | true
--   user_states  | true

-- 2. Inspect all active policies & confirm auth.uid() ownership rules
SELECT tablename, policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('user_states', 'leaderboard')
ORDER BY tablename, cmd;

-- Expected:
--   user_states: SELECT/INSERT/UPDATE/DELETE restricted to authenticated with (auth.uid() = user_id)
--   leaderboard: SELECT restricted to (is_public = true OR auth.uid() = user_id);
--                INSERT/UPDATE/DELETE restricted to (auth.uid() = user_id)

-- 3. Confirm anon & PUBLIC have ZERO grants on private user_states
SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN ('user_states', 'leaderboard')
  AND grantee IN ('anon', 'PUBLIC');

-- Expected: 0 rows returned!

-- 4. Confirm server-side updated_at trigger exists
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE event_object_schema = 'public'
  AND event_object_table = 'user_states';

-- Expected: trg_user_states_updated_at | UPDATE | user_states
