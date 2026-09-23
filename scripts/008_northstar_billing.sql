-- Bind every Northstar member to a Stripe customer so login, checkout,
-- webhooks, and the billing cron can update the same row.

ALTER TABLE public.northstar_members
  ADD COLUMN IF NOT EXISTS stripe_customer_id text,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
  ADD COLUMN IF NOT EXISTS billing_status text NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS trial_ends_at timestamp,
  ADD COLUMN IF NOT EXISTS current_period_ends_at timestamp;

CREATE UNIQUE INDEX IF NOT EXISTS northstar_members_stripe_customer_idx
  ON public.northstar_members (stripe_customer_id)
  WHERE stripe_customer_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS northstar_members_billing_status_idx
  ON public.northstar_members (billing_status);
