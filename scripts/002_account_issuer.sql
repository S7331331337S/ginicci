-- Better Auth 1.7 scopes account identity by issuer.
-- See https://better-auth.com/docs/guides/1-7-upgrade-guide#account-identity-is-scoped-by-issuer
-- Add the required "issuer" column to the account table. Email/password
-- (credential) accounts use the synthetic issuer "local:credential".
ALTER TABLE "account" ADD COLUMN IF NOT EXISTS "issuer" text;

-- Backfill any pre-existing rows created before the 1.7 upgrade.
UPDATE "account"
SET "issuer" = 'local:' || "providerId"
WHERE "issuer" IS NULL;
