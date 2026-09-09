import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NorthstarCheckout } from "@/components/checkout/embedded-checkout";
import { auth } from "@/lib/auth";
import { getTier, type BillingInterval } from "@/lib/tiers";

export const metadata = {
  title: "Checkout — Northstar by Ginicci",
  description: "Complete your Northstar subscription.",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; interval?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) redirect("/sign-up")

  const { tier: tierId, interval: rawInterval } = await searchParams;

  // Only self-serve paid tiers reach embedded checkout. Explorer is presented
  // as free (routes to sign-up) and Catalyst is custom/enterprise (contact sales).
  const SELF_SERVE_PAID_TIERS = new Set(["builder"]);

  const tier = tierId ? getTier(tierId) : undefined;
  if (!tier) redirect("/#pricing");
  if (!SELF_SERVE_PAID_TIERS.has(tier.id)) {
    redirect(tier.id === "catalyst" ? "/contact" : "/sign-up");
  }

  const interval: BillingInterval =
    rawInterval === "monthly" ? "monthly" : "annual";

  const amount =
    interval === "annual"
      ? tier.priceInCents.annual * 12
      : tier.priceInCents.monthly;
  const priceLabel = `$${(amount / 100).toLocaleString()} / ${
    interval === "annual" ? "year" : "month"
  }`;

  return (
    <main className="keyboard-safe-page bg-background">
      <div className="mx-auto max-w-3xl px-6 py-16 lg:py-24">
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Checkout
          </p>
          <h1 className="mt-3 font-display text-4xl md:text-5xl tracking-tight">
            Northstar {tier.name}
          </h1>
          <p className="mt-3 text-muted-foreground">{tier.description}</p>
          <p className="mt-4 font-mono text-sm text-foreground">
            {priceLabel}
            <span className="text-muted-foreground">
              {" "}
              · billed {interval === "annual" ? "annually" : "monthly"}
            </span>
          </p>
          {tier.trialPeriodDays ? (
            <p className="mt-3 text-sm text-muted-foreground">
              {tier.trialPeriodDays}-day free trial. Your subscription begins after the trial ends.
            </p>
          ) : null}
        </div>

        <NorthstarCheckout tierId={tier.id} interval={interval} />
      </div>
    </main>
  );
}
