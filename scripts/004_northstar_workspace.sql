-- Extend the member workspace so Northstar can persist a fuller operating plan
-- and keep conversation history for signed-in users.

ALTER TABLE public.northstar_roadmaps
  ADD COLUMN IF NOT EXISTS current_position text,
  ADD COLUMN IF NOT EXISTS offering text,
  ADD COLUMN IF NOT EXISTS connections text[] NOT NULL DEFAULT ARRAY[]::text[],
  ADD COLUMN IF NOT EXISTS thirty_day_plan text,
  ADD COLUMN IF NOT EXISTS recommended_tier text;

CREATE TABLE IF NOT EXISTS public.northstar_conversations (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'New conversation',
  offering text,
  messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS northstar_conversations_user_updated_idx
  ON public.northstar_conversations (user_id, updated_at DESC);
