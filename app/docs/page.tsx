import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/site-page";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Documentation — Northstar by Ginicci",
  description: "How to start with Northstar, the four Ginicci offerings, and the member workspace.",
};

const sections = [
  {
    group: "Start here",
    items: [
      {
        title: "Talk to Northstar",
        desc: "Create a free Explorer account first. Then talk to Northstar about what you are building, changing, or trying to become.",
        href: "/sign-up",
      },
      {
        title: "The four offerings",
        desc: "Business development, career, partnerships, and knowledge — Northstar maps you onto the path that fits.",
        href: "/#features",
      },
      {
        title: "Save your first scope",
        desc: "Northstar writes a north star, three priorities, and a next action into your workspace. Upgrade to Builder after that first scope.",
        href: "/dashboard",
      },
    ],
  },
  {
    group: "Workspace",
    items: [
      {
        title: "Member workspace",
        desc: "Signed-in conversations persist. Your roadmap, connections, and 30-day plan stay on the right rail.",
        href: "/dashboard",
      },
      {
        title: "Builder trial",
        desc: "Builder is $79/month with a 14-day trial for people actively executing inside the ecosystem.",
        href: "/checkout?tier=builder&interval=annual",
      },
      {
        title: "Catalyst",
        desc: "High-touch support, prepared introductions, and a dedicated operator. Talk to us first.",
        href: "/contact",
      },
    ],
  },
  {
    group: "How Northstar works",
    items: [
      {
        title: "Discover",
        desc: "One question at a time until the outcome, constraints, and missing support are obvious.",
        href: "/#how-it-works",
      },
      {
        title: "Develop",
        desc: "Northstar writes a roadmap, a 30-day plan, and the kind of people or programs you need.",
        href: "/dashboard",
      },
      {
        title: "Connect",
        desc: "Connection briefs are starting points. Ginicci does not pretend an introduction already happened.",
        href: "/dashboard",
      },
    ],
  },
];

export default function DocsPage() {
  return (
    <SitePage
      eyebrow="Documentation"
      title="Start with Northstar."
      description="Northstar is the agentic interface into Ginicci. Use it to find direction, then keep the plan in your workspace."
    >
      <div className="flex flex-col gap-16">
        {sections.map((section) => (
          <div key={section.group}>
            <h2 className="text-sm font-mono text-muted-foreground mb-8">{section.group}</h2>
            <div className="grid md:grid-cols-3 gap-px bg-border border border-border">
              {section.items.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group bg-background p-6 lg:p-8 flex flex-col gap-3 transition-colors hover:bg-accent"
                >
                  <h3 className="text-lg font-display">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm text-foreground/70 group-hover:text-foreground transition-colors">
                    Open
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
