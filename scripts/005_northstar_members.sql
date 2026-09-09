-- Seed every Ginicci account as an Explorer member so Northstar
-- can persist their first scope and prompt a Builder upgrade.

CREATE TABLE IF NOT EXISTS public.northstar_members (
  user_id text PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  tier text NOT NULL DEFAULT 'explorer',
  first_scope_at timestamp,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS northstar_members_tier_idx
  ON public.northstar_members (tier);
