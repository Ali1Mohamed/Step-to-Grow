-- ============================================================================
-- Step to Grow — Supabase Row Level Security (RLS) & Data Integrity Migration
-- File: supabase_rls_migration.sql
-- Safe to run multiple times (idempotent & non-destructive — NO DROP TABLE!)
-- Run manually in: Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. Ensure user_states table exists with strict ownership FK
CREATE TABLE IF NOT EXISTS public.user_states (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (MANDATORY)
ALTER TABLE public.user_states ENABLE ROW LEVEL SECURITY;
-- Force RLS even for table owners in non-superuser contexts
ALTER TABLE public.user_states FORCE ROW LEVEL SECURITY;

-- Drop old policies safely by name before recreating (non-destructive to data)
DROP POLICY IF EXISTS "Users manage own state" ON public.user_states;
DROP POLICY IF EXISTS "user_states_select_own" ON public.user_states;
DROP POLICY IF EXISTS "user_states_insert_own" ON public.user_states;
DROP POLICY IF EXISTS "user_states_update_own" ON public.user_states;
DROP POLICY IF EXISTS "user_states_delete_own" ON public.user_states;

-- Explicit per-operation ownership policies using auth.uid()
CREATE POLICY "user_states_select_own"
  ON public.user_states
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "user_states_insert_own"
  ON public.user_states
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_states_update_own"
  ON public.user_states
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id); -- Prevents changing ownership (user_id)

CREATE POLICY "user_states_delete_own"
  ON public.user_states
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Prevent anonymous / public access explicitly
REVOKE ALL ON TABLE public.user_states FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_states TO authenticated;

-- 2. Auto-update updated_at timestamp on server side (protects against skewed client clocks)
CREATE OR REPLACE FUNCTION public.stg_touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_states_updated_at ON public.user_states;
CREATE TRIGGER trg_user_states_updated_at
  BEFORE UPDATE ON public.user_states
  FOR EACH ROW
  EXECUTE FUNCTION public.stg_touch_updated_at();

-- 3. Optional public opt-in leaderboard table with strict owner-write policies
CREATE TABLE IF NOT EXISTS public.leaderboard (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(display_name) <= 40),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1 AND level <= 999),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0 AND xp <= 10000000),
  streak INTEGER NOT NULL DEFAULT 0 CHECK (streak >= 0 AND streak <= 10000),
  trees INTEGER NOT NULL DEFAULT 0 CHECK (trees >= 0 AND trees <= 100000),
  prayers INTEGER NOT NULL DEFAULT 0 CHECK (prayers >= 0 AND prayers <= 1000000),
  is_public BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Non-destructive column add for existing leaderboard tables
ALTER TABLE public.leaderboard ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "leaderboard_read_auth" ON public.leaderboard;
DROP POLICY IF EXISTS "leaderboard_insert_own" ON public.leaderboard;
DROP POLICY IF EXISTS "leaderboard_update_own" ON public.leaderboard;
DROP POLICY IF EXISTS "leaderboard_delete_own" ON public.leaderboard;

-- Only signed-in users can read opted-in rows (or their own row); no email or private fields exist
CREATE POLICY "leaderboard_read_auth"
  ON public.leaderboard
  FOR SELECT
  TO authenticated
  USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "leaderboard_insert_own"
  ON public.leaderboard
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "leaderboard_update_own"
  ON public.leaderboard
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "leaderboard_delete_own"
  ON public.leaderboard
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

REVOKE ALL ON TABLE public.leaderboard FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.leaderboard TO authenticated;

-- ============================================================================
-- VERIFICATION QUERIES (Run after applying migration):
--   SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';
--   SELECT tablename, policyname, cmd, roles FROM pg_policies WHERE schemaname = 'public';
--
-- ROLLBACK NOTES (only if needed — does NOT delete user data):
--   DROP TRIGGER IF EXISTS trg_user_states_updated_at ON public.user_states;
--   DROP FUNCTION IF EXISTS public.stg_touch_updated_at();
--   (Then restore prior policy names if required.)
-- ============================================================================
