-- User-uploaded files and photos. Bytes live in a side table so listings stay light.

CREATE TABLE IF NOT EXISTS public.northstar_attachments (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  conversation_id text,
  filename text NOT NULL,
  media_type text NOT NULL,
  byte_size integer NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.northstar_attachment_blobs (
  id text PRIMARY KEY REFERENCES public.northstar_attachments (id) ON DELETE CASCADE,
  bytes bytea NOT NULL
);

CREATE INDEX IF NOT EXISTS northstar_attachments_user_idx
  ON public.northstar_attachments (user_id, created_at DESC);
