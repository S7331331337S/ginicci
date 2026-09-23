-- Companion memory graph, workspace files, todos, usage, and conversation kinds.
-- pgvector stores embeddings so Northstar can recall without replaying full chats.

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS public.northstar_profiles (
  user_id text PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  display_name text,
  public_name text,
  website text,
  location text,
  role text,
  true_self text,
  growing_toward text,
  intro_complete boolean NOT NULL DEFAULT false,
  daily_prompt text,
  last_daily_at timestamp,
  public_identity jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.northstar_memories (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  kind text NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  embedding vector(1536),
  parent_id text REFERENCES public.northstar_memories (id) ON DELETE SET NULL,
  related_ids text[] NOT NULL DEFAULT ARRAY[]::text[],
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS northstar_memories_user_kind_idx
  ON public.northstar_memories (user_id, kind, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.northstar_todos (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  conversation_id text REFERENCES public.northstar_conversations (id) ON DELETE SET NULL,
  title text NOT NULL,
  detail text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open',
  due_on date,
  source text NOT NULL DEFAULT 'northstar',
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS northstar_todos_user_status_idx
  ON public.northstar_todos (user_id, status, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.northstar_workspace_files (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  path text NOT NULL,
  title text NOT NULL,
  kind text NOT NULL,
  content text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  UNIQUE (user_id, path)
);

CREATE TABLE IF NOT EXISTS public.northstar_usage (
  user_id text NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  day date NOT NULL DEFAULT CURRENT_DATE,
  turns integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

CREATE TABLE IF NOT EXISTS public.northstar_user_skills (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  name text NOT NULL,
  lesson text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  UNIQUE (user_id, name)
);

ALTER TABLE public.northstar_conversations
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'chat',
  ADD COLUMN IF NOT EXISTS milestone_todo_id text;

CREATE INDEX IF NOT EXISTS northstar_conversations_user_kind_idx
  ON public.northstar_conversations (user_id, kind, updated_at DESC);
