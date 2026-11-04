-- ============================================================
-- CodeBattle Database Migration
-- Run this in your Supabase SQL Editor to add missing columns
-- ============================================================

-- 1. Add missing columns to `matches` table
-- These are required by matchService.js for invite codes, multi-player, and question assignment
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS invite_code TEXT;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS max_players INTEGER DEFAULT 2;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS participant_ids UUID[] DEFAULT '{}';
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS question_id UUID REFERENCES public.questions(id) ON DELETE SET NULL;

-- Create a unique index on invite_code for fast lookups
CREATE UNIQUE INDEX IF NOT EXISTS idx_matches_invite_code ON public.matches (invite_code) WHERE invite_code IS NOT NULL;

-- 2. Add missing columns to `profiles` table
-- These are required by userController.js for profile editing
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS preferred_languages TEXT[] DEFAULT '{}';

-- 3. Fix `submissions.language_id` type: change from INTEGER to TEXT
-- The backend sends string language names (e.g., "typescript", "python"), not integer IDs
-- Step 1: Drop the NOT NULL constraint temporarily, alter type, then re-add if needed
ALTER TABLE public.submissions ALTER COLUMN language_id TYPE TEXT USING language_id::TEXT;

-- 4. Allow the service role to operate (the backend uses SERVICE_ROLE_KEY)
-- Drop first to avoid "already exists" errors, then recreate
DROP POLICY IF EXISTS "Service role can insert matches" ON public.matches;
CREATE POLICY "Service role can insert matches"
ON public.matches FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can update matches" ON public.matches;
CREATE POLICY "Service role can update matches"
ON public.matches FOR UPDATE TO service_role USING (true);

DROP POLICY IF EXISTS "Service role can insert submissions" ON public.submissions;
CREATE POLICY "Service role can insert submissions"
ON public.submissions FOR INSERT TO service_role WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can update submissions" ON public.submissions;
CREATE POLICY "Service role can update submissions"
ON public.submissions FOR UPDATE TO service_role USING (true);

DROP POLICY IF EXISTS "Service role can insert profiles" ON public.profiles;
CREATE POLICY "Service role can insert profiles"
ON public.profiles FOR INSERT TO service_role WITH CHECK (true);

-- ============================================================
-- Done! All missing columns have been added.
-- ============================================================
