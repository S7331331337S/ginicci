"use client";

import { useCallback } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";
import { startSubscriptionCheckout, syncCurrentBilling } from "@/app/actions/stripe";
import type { BillingInterval } from "@/lib/tiers";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

export function NorthstarCheckout({
  tierId,
  interval,
}: {
  tierId: string;
  interval: BillingInterval;
}) {
  const fetchClientSecret = useCallback(async () => {
    const clientSecret = await startSubscriptionCheckout(tierId, interval);
    if (!clientSecret) {
      throw new Error("Unable to start checkout.");
    }
    return clientSecret;
  }, [tierId, interval]);

  const onComplete = useCallback(async () => {
    await syncCurrentBilling().catch(() => null)
    window.location.assign("/dashboard?billing=updated")
  }, [])

  if (!stripePromise) {
    return (
      <div className="rounded-lg border border-foreground/15 bg-muted/30 p-6 text-sm text-muted-foreground">
        Payments are not configured yet. Add{" "}
        <code className="font-mono text-foreground">
          NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
        </code>{" "}
        and{" "}
        <code className="font-mono text-foreground">STRIPE_SECRET_KEY</code> to
        enable checkout.
      </div>
    );
  }

  return (
    <div className="min-h-[520px]">
      <EmbeddedCheckoutProvider
        stripe={stripePromise}
        options={{ fetchClientSecret, onComplete }}
      >
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
