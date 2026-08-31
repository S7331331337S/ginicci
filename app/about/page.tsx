import type { Metadata } from "next";
import { SitePage } from "@/components/site-page";

export const metadata: Metadata = {
  title: "About — Northstar by Ginicci",
  description:
    "Northstar by Ginicci is an ecosystem for building the businesses, careers, and partnerships that create professional growth.",
};

const values = [
  {
    title: "Direction over noise",
    body: "Every founder deserves a north star. We build tools that clarify where to go next, not more dashboards to drown in.",
  },
  {
    title: "Ecosystems, not silos",
    body: "Growth happens at the intersection of people, knowledge, and opportunity. We connect all three in one place.",
  },
  {
    title: "Agents that do the work",
    body: "Reliable, always-on AI agents that execute real operations, so the humans can focus on judgment and relationships.",
  },
  {
    title: "Trust by default",
    body: "Encrypted execution, full audit trails, and transparent operations are the baseline, not an upsell.",
  },
];

const stats = [
  { value: "2024", label: "Founded" },
  { value: "100+", label: "Integrations" },
  { value: "99.9%", label: "Reliable execution" },
  { value: "24/7", label: "Always-on operations" },
];

export default function AboutPage() {
  return (
    <SitePage
      eyebrow="About Ginicci"
      title="We build the ecosystem for what comes next."
      description="Northstar is where founders and professionals find the people, knowledge, and opportunities that move them forward — powered by agents that turn direction into execution."
    >
      <div className="grid lg:grid-cols-4 gap-8 pb-20 border-b border-border">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col gap-2">
            <span className="text-4xl lg:text-5xl font-display">{s.value}</span>
            <span className="text-sm text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-x-16 gap-y-12 mt-20">
        {values.map((v) => (
          <div key={v.title}>
            <h2 className="text-2xl lg:text-3xl font-display mb-3">{v.title}</h2>
            <p className="text-muted-foreground leading-relaxed">{v.body}</p>
          </div>
        ))}
      </div>
    </SitePage>
  );
}
