import type { Metadata } from "next";
import { SitePage } from "@/components/site-page";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact — Northstar by Ginicci",
  description: "Book a demo or talk to the Northstar team about building with Ginicci.",
};

const channels = [
  { label: "Sales", value: "sales@ginicci.com" },
  { label: "Support", value: "support@ginicci.com" },
  { label: "Press", value: "press@ginicci.com" },
];

export default function ContactPage() {
  return (
    <SitePage
      eyebrow="Contact"
      title="Let's talk."
      description="Book a demo, ask about pricing, or tell us what you're building. We read every message."
    >
      <div className="grid lg:grid-cols-5 gap-12 lg:gap-16">
        <div className="lg:col-span-3">
          <ContactForm />
        </div>
        <div className="lg:col-span-2 flex flex-col gap-10">
          <div>
            <h2 className="text-sm font-mono text-muted-foreground mb-6">Reach us directly</h2>
            <div className="flex flex-col gap-5">
              {channels.map((c) => (
                <div key={c.label} className="flex flex-col gap-1 border-b border-border pb-5">
                  <span className="text-sm text-muted-foreground">{c.label}</span>
                  <a
                    href={`mailto:${c.value}`}
                    className="text-lg font-display hover:text-primary transition-colors"
                  >
                    {c.value}
                  </a>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-sm font-mono text-muted-foreground mb-3">Response time</h2>
            <p className="text-muted-foreground leading-relaxed">
              We aim to reply within one business day. Catalyst customers receive 24/7 dedicated support.
            </p>
          </div>
        </div>
      </div>
    </SitePage>
  );
}
