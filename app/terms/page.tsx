import type { Metadata } from "next";
import { SitePage } from "@/components/site-page";

export const metadata: Metadata = {
  title: "Terms of Service — Northstar by Ginicci",
  description: "The terms governing your use of the Ginicci platform.",
};

const sections = [
  {
    heading: "Acceptance of terms",
    body: "By accessing or using Ginicci, you agree to be bound by these terms. If you are using the service on behalf of an organization, you agree on its behalf.",
  },
  {
    heading: "Use of the service",
    body: "You may use Ginicci only in compliance with these terms and all applicable laws. You are responsible for the agents you configure and the actions they perform on your behalf.",
  },
  {
    heading: "Accounts",
    body: "You are responsible for safeguarding your account credentials and for all activity under your account. Notify us immediately of any unauthorized use.",
  },
  {
    heading: "Subscriptions and billing",
    body: "Paid plans are billed in advance on a monthly or annual basis. Fees are non-refundable except as required by law. You can cancel at any time, effective at the end of the current billing period.",
  },
  {
    heading: "Acceptable use",
    body: "You may not use the service to violate laws, infringe rights, distribute malware, or attempt to disrupt or reverse-engineer the platform. We may suspend accounts that violate these terms.",
  },
  {
    heading: "Limitation of liability",
    body: "The service is provided \u201Cas is.\u201D To the maximum extent permitted by law, Ginicci is not liable for indirect, incidental, or consequential damages arising from your use of the service.",
  },
  {
    heading: "Contact",
    body: "Questions about these terms can be sent to legal@ginicci.com.",
  },
];

export default function TermsPage() {
  return (
    <SitePage
      eyebrow="Legal"
      title="Terms of Service"
      description="Last updated February 2026. These terms govern your use of Ginicci."
    >
      <div className="max-w-3xl flex flex-col gap-12">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-2xl font-display mb-3">{s.heading}</h2>
            <p className="text-muted-foreground leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>
    </SitePage>
  );
}
