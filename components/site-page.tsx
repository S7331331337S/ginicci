import type { ReactNode } from "react";
import { Navigation } from "@/components/landing/navigation";
import { FooterSection } from "@/components/landing/footer-section";

interface SitePageProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  children?: ReactNode;
}

export function SitePage({ eyebrow, title, description, children }: SitePageProps) {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-background">
      <Navigation />

      {/* Header band — dark so the transparent nav stays readable */}
      <header className="relative bg-black pt-40 pb-20 lg:pt-48 lg:pb-28 overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div
              key={`h-${i}`}
              className="absolute h-px bg-white/10"
              style={{ top: `${12.5 * (i + 1)}%`, left: 0, right: 0 }}
            />
          ))}
          {[...Array(12)].map((_, i) => (
            <div
              key={`v-${i}`}
              className="absolute w-px bg-white/10"
              style={{ left: `${8.33 * (i + 1)}%`, top: 0, bottom: 0 }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12">
          <span className="inline-flex items-center gap-3 text-sm font-mono text-white/60 mb-6">
            <span className="w-8 h-px bg-white/30" />
            {eyebrow}
          </span>
          <h1 className="text-5xl md:text-6xl lg:text-[88px] font-display tracking-tight leading-[0.95] text-white text-balance max-w-4xl">
            {title}
          </h1>
          {description && (
            <p className="mt-8 text-lg lg:text-xl text-white/60 leading-relaxed max-w-2xl text-pretty">
              {description}
            </p>
          )}
        </div>
      </header>

      {children && (
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-20 lg:py-28">
          {children}
        </div>
      )}

      <FooterSection />
    </main>
  );
}
