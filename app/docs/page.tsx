import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/site-page";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Documentation — Northstar by Ginicci",
  description: "Guides, API reference, and SDK docs for building agents on Ginicci.",
};

const sections = [
  {
    group: "Getting started",
    items: [
      { title: "Quickstart", desc: "Ship your first agent in under five minutes." },
      { title: "Core concepts", desc: "Agents, tasks, workspaces, and roles explained." },
      { title: "Authentication", desc: "API keys, OAuth, and session management." },
    ],
  },
  {
    group: "SDK",
    items: [
      { title: "TypeScript SDK", desc: "Fully typed agent configs and streaming responses." },
      { title: "Streaming", desc: "Watch agents think and act in real time." },
      { title: "Local debugging", desc: "Test agents locally before deploying." },
    ],
  },
  {
    group: "Platform",
    items: [
      { title: "Multi-model routing", desc: "OpenAI, Anthropic, Mistral, or bring your own." },
      { title: "Integrations", desc: "Connect 100+ tools with OAuth and webhooks." },
      { title: "Audit & security", desc: "Encrypted execution and full audit trails." },
    ],
  },
];

export default function DocsPage() {
  return (
    <SitePage
      eyebrow="Documentation"
      title="Build with intelligence."
      description="Everything you need to design, ship, and operate reliable AI agents on Ginicci."
    >
      <div className="flex flex-col gap-16">
        {sections.map((section) => (
          <div key={section.group}>
            <h2 className="text-sm font-mono text-muted-foreground mb-8">{section.group}</h2>
            <div className="grid md:grid-cols-3 gap-px bg-border border border-border">
              {section.items.map((item) => (
                <Link
                  key={item.title}
                  href="/docs"
                  className="group bg-background p-6 lg:p-8 flex flex-col gap-3 transition-colors hover:bg-accent"
                >
                  <h3 className="text-lg font-display">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm text-foreground/70 group-hover:text-foreground transition-colors">
                    Read
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </SitePage>
  );
}
