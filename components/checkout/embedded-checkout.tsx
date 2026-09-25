"use client";

import { useCallback, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";
import { startSubscriptionCheckout } from "@/app/actions/stripe";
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
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const fetchClientSecret = useCallback(async () => {
    try {
      const clientSecret = await startSubscriptionCheckout(tierId, interval);
      if (!clientSecret) {
        throw new Error("Unable to start checkout.");
      }
      return clientSecret;
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to start checkout.";
      setError(message);
      throw cause;
    }
  }, [tierId, interval]);

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm text-foreground" role="alert">
        <p>{error}</p>
        <button
          type="button"
          className="mt-4 font-medium underline underline-offset-4"
          onClick={() => {
            setError(null);
            setAttempt((value) => value + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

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
        key={attempt}
        stripe={stripePromise}
        options={{ fetchClientSecret }}
      >
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
