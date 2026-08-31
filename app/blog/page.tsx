import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/site-page";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog — Northstar by Ginicci",
  description: "Perspectives on AI agents, ecosystems, and building what comes next.",
};

const posts = [
  {
    title: "Designing agents that earn trust",
    excerpt:
      "What it takes to move from impressive demos to production systems your business can actually rely on.",
    category: "Engineering",
    date: "Feb 12, 2026",
  },
  {
    title: "The north star metric for founders",
    excerpt:
      "Why direction beats speed, and how to find the single number that should guide your next quarter.",
    category: "Strategy",
    date: "Jan 28, 2026",
  },
  {
    title: "Multi-model routing in practice",
    excerpt:
      "How Northstar decides which model runs which task, and why bringing your own model matters.",
    category: "Product",
    date: "Jan 9, 2026",
  },
  {
    title: "Building an ecosystem, not an app",
    excerpt:
      "The connective tissue between people, knowledge, and opportunity is where compounding growth lives.",
    category: "Company",
    date: "Dec 15, 2025",
  },
];

export default function BlogPage() {
  return (
    <SitePage
      eyebrow="Blog"
      title="Notes from the ecosystem."
      description="Perspectives on AI agents, professional growth, and building what comes next."
    >
      <div className="grid md:grid-cols-2 gap-px bg-border border border-border">
        {posts.map((post) => (
          <Link
            key={post.title}
            href="/blog"
            className="group bg-background p-8 lg:p-10 flex flex-col gap-4 transition-colors hover:bg-accent"
          >
            <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
              <span className="text-primary">{post.category}</span>
              <span className="w-1 h-1 rounded-full bg-muted-foreground" />
              <span>{post.date}</span>
            </div>
            <h2 className="text-2xl lg:text-3xl font-display leading-tight text-balance">
              {post.title}
            </h2>
            <p className="text-muted-foreground leading-relaxed">{post.excerpt}</p>
            <span className="mt-auto inline-flex items-center gap-1 text-sm text-foreground/70 group-hover:text-foreground transition-colors">
              Read article
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </SitePage>
  );
}
