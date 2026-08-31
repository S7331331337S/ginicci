import type { Metadata } from "next";
import { SitePage } from "@/components/site-page";

export const metadata: Metadata = {
  title: "Privacy Policy — Northstar by Ginicci",
  description: "How Ginicci collects, uses, and protects your data.",
};

const sections = [
  {
    heading: "Information we collect",
    body: "We collect the information you provide when you create an account, configure agents, or contact us — including your name, email, and workspace content. We also collect usage and diagnostic data to operate and improve the platform.",
  },
  {
    heading: "How we use information",
    body: "We use your information to provide and secure the service, execute the agents and tasks you configure, communicate with you, and comply with legal obligations. We do not sell your personal data.",
  },
  {
    heading: "Data security",
    body: "All execution is encrypted in transit and at rest. We maintain full audit trails, enforce least-privilege access internally, and undergo regular security reviews.",
  },
  {
    heading: "Data retention",
    body: "We retain your data for as long as your account is active or as needed to provide the service. You can request deletion of your account and associated data at any time.",
  },
  {
    heading: "Your rights",
    body: "Depending on your location, you may have the right to access, correct, export, or delete your personal data. To exercise these rights, contact privacy@ginicci.com.",
  },
  {
    heading: "Contact",
    body: "Questions about this policy can be sent to privacy@ginicci.com. We will respond within a reasonable timeframe.",
  },
];

export default function PrivacyPage() {
  return (
    <SitePage
      eyebrow="Legal"
      title="Privacy Policy"
      description="Last updated February 2026. This policy explains how we handle your data."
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
