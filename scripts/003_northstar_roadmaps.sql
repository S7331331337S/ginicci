-- Persist each member's current Northstar roadmap.
CREATE TABLE IF NOT EXISTS public.northstar_roadmaps (
  user_id text PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  north_star text NOT NULL,
  priorities text[] NOT NULL DEFAULT ARRAY[]::text[],
  next_action text NOT NULL,
  next_action_complete boolean NOT NULL DEFAULT false,
  updated_at timestamp NOT NULL DEFAULT now()
);
