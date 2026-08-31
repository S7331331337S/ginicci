import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/site-page";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Careers — Northstar by Ginicci",
  description: "Help us build the ecosystem for what comes next. Open roles at Ginicci.",
};

const roles = [
  { title: "Senior Product Engineer", team: "Engineering", location: "Remote", type: "Full-time" },
  { title: "Applied AI Engineer", team: "Engineering", location: "Remote", type: "Full-time" },
  { title: "Product Designer", team: "Design", location: "Remote", type: "Full-time" },
  { title: "Developer Advocate", team: "Growth", location: "Remote", type: "Full-time" },
  { title: "Founding Account Executive", team: "Sales", location: "New York, NY", type: "Full-time" },
];

const perks = [
  "Fully remote, async-first",
  "Meaningful equity",
  "Top-tier compute budget",
  "Health, dental & vision",
  "Annual team offsites",
  "Learning stipend",
];

export default function CareersPage() {
  return (
    <SitePage
      eyebrow="Careers"
      title="Build what comes next, with us."
      description="We are a small team with an outsized ambition: an ecosystem where businesses, careers, and partnerships compound. Come help us build it."
    >
      <div className="mb-20">
        <h2 className="text-sm font-mono text-muted-foreground mb-8">Why Ginicci</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
          {perks.map((perk) => (
            <div key={perk} className="flex items-center gap-3 border-b border-border py-4">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span className="text-sm">{perk}</span>
            </div>
          ))}
        </div>
      </div>

      <h2 className="text-sm font-mono text-muted-foreground mb-8">Open roles</h2>
      <div className="border border-border">
        {roles.map((role) => (
          <Link
            key={role.title}
            href="/contact"
            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 lg:p-8 border-b border-border last:border-b-0 transition-colors hover:bg-accent"
          >
            <div>
              <h3 className="text-xl lg:text-2xl font-display">{role.title}</h3>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                <span>{role.team}</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground" />
                <span>{role.location}</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground" />
                <span>{role.type}</span>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-medium shrink-0">
              Apply
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </SitePage>
  );
}
