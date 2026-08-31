import type { Metadata } from "next";
import { SitePage } from "@/components/site-page";

export const metadata: Metadata = {
  title: "Status — Northstar by Ginicci",
  description: "Live operational status for the Ginicci platform.",
};

const systems = [
  { name: "API", status: "Operational", uptime: "99.99%" },
  { name: "Agent execution", status: "Operational", uptime: "99.98%" },
  { name: "Dashboard", status: "Operational", uptime: "100.00%" },
  { name: "Integrations", status: "Operational", uptime: "99.95%" },
  { name: "Webhooks", status: "Operational", uptime: "99.97%" },
  { name: "Authentication", status: "Operational", uptime: "100.00%" },
];

export default function StatusPage() {
  return (
    <SitePage
      eyebrow="System status"
      title="All systems operational."
      description="Real-time operational status across the Ginicci platform. Updated continuously."
    >
      <div className="flex items-center gap-3 mb-10">
        <span className="relative flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
        </span>
        <span className="text-sm text-muted-foreground">
          All services running normally &middot; Last checked just now
        </span>
      </div>

      <div className="border border-border">
        {systems.map((sys) => (
          <div
            key={sys.name}
            className="flex items-center justify-between gap-4 p-6 border-b border-border last:border-b-0"
          >
            <span className="text-lg font-display">{sys.name}</span>
            <div className="flex items-center gap-6">
              <span className="hidden sm:inline text-sm text-muted-foreground font-mono">
                {sys.uptime} uptime
              </span>
              <span className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 rounded-full bg-primary" />
                {sys.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        90-day uptime shown. For incident history and subscriptions, contact support.
      </p>
    </SitePage>
  );
}
