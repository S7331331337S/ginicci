"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Check, Zap } from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";

const plans = [
  {
    name: "Explorer",
    tierId: "explorer",
    description: "A focused entry point into the Northstar ecosystem",
    price: { monthly: 0, annual: 0 },
    features: [
      "Talk with Northstar",
      "One north star roadmap",
      "Business, career, partnership, and knowledge paths",
      "Save your plan after you create an account",
      "Community support",
    ],
    cta: "Start free",
    href: "/sign-up",
    highlight: false,
  },
  {
    name: "Builder",
    tierId: "builder",
    description: "A deeper operating layer for active founders and professionals",
    price: { monthly: 79, annual: 65 },
    features: [
      "Full Northstar workspace",
      "Saved conversations and roadmaps",
      "Connection briefs and 30-day plans",
      "Priority support",
      "Team workspaces",
      "Custom agent roles",
      "7-day trial, then monthly",
    ],
    cta: "Start 7-day trial",
    href: "/sign-up",
    highlight: true,
  },
  {
    name: "Catalyst",
    tierId: "catalyst",
    description: "High-touch support for ambitious ecosystem builders",
    price: { monthly: null, annual: null },
    features: [
      "Dedicated ecosystem operator",
      "Warm introductions, prepared by Northstar",
      "Unlimited conversations",
      "24/7 dedicated support",
      "Private deployment",
      "SLA guarantee",
      "Custom model routing",
      "Advanced security",
    ],
    cta: "Contact sales",
    href: "/contact",
    highlight: false,
  },
];

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="pricing" ref={sectionRef} className="relative py-32 lg:py-40">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Header - Dramatic offset */}
        <div className="grid lg:grid-cols-12 gap-8 mb-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-8">
              <span className="w-12 h-px bg-foreground/30" />
              Pricing
            </span>
            <h2 className={`text-6xl md:text-7xl lg:text-[128px] font-display tracking-tight leading-[0.9] transition-all duration-1000 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}>
              Invest in
              <br />
              <span className="text-stroke">momentum.</span>
            </h2>
          </div>
          
          <div className="lg:col-span-5 relative p-0 h-96 lg:h-auto">
            {/* Whale image */}
            <div className={`absolute inset-0 pointer-events-none transition-all duration-1000 delay-100 ${
              isVisible ? "opacity-100" : "opacity-0"
            }`}>
              <img
                src="/images/whale.png"
                alt="Organic whale"
                className="w-full h-full object-contain object-center"
              />
            </div>

          </div>
        </div>

        <div className="mb-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-end">
          <div
            className="inline-flex rounded-full border border-foreground/15 bg-background p-1"
            role="group"
            aria-label="Billing interval"
          >
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              aria-pressed={!isAnnual}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                !isAnnual ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              aria-pressed={isAnnual}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isAnnual ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Annual
            </button>
          </div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#b75b98]">
            Save up to 18% annually
          </span>
        </div>

        {/* Pricing cards - Horizontal layout with overlap */}
        <div className="relative">
          <div className="grid lg:grid-cols-3 gap-4 lg:gap-0">
            {plans.map((plan, index) => {
              const checkoutHref =
                plan.price.monthly === null || plan.price.monthly === 0
                  ? plan.href
                  : `/checkout?tier=${plan.tierId}&interval=${isAnnual ? "annual" : "monthly"}`;
              const visibilityClass = isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12";
              const cardInner = (
                <div className="p-8 lg:p-10">
                  <div className="mb-8 pb-8 border-b border-foreground/10">
                    <span className="font-mono text-xs text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-2xl lg:text-3xl font-display mt-2">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                  </div>

                  <div className="mb-8">
                    {plan.price.monthly !== null ? (
                      <div className="flex items-baseline gap-2">
                        <span className="text-5xl lg:text-6xl font-display">
                          ${isAnnual ? plan.price.annual : plan.price.monthly}
                        </span>
                        <span className="text-muted-foreground text-sm">/month</span>
                      </div>
                    ) : (
                      <span className="text-4xl font-display">Custom</span>
                    )}
                    {plan.price.monthly !== null && plan.price.monthly > 0 && (
                      <p className="text-xs text-muted-foreground mt-2 font-mono">
                        {isAnnual ? "billed annually" : "billed monthly"}
                      </p>
                    )}
                  </div>

                  <ul className="space-y-3 mb-10">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <Check className="w-4 h-4 text-[#eca8d6] mt-0.5 shrink-0" />
                        <span className="text-sm text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.highlight ? (
                    <BorderBeam
                      size="sm"
                      colorVariant="colorful"
                      strength={0.7}
                      theme="dark"
                      borderRadius={0}
                      className="w-full"
                    >
                      <Link
                        href={checkoutHref}
                        className="w-full py-4 flex items-center justify-center gap-2 text-sm font-medium transition-all group bg-foreground text-background hover:bg-foreground/90"
                      >
                        {plan.cta}
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </BorderBeam>
                  ) : (
                    <Link
                      href={checkoutHref}
                      className="w-full py-4 flex items-center justify-center gap-2 text-sm font-medium transition-all group border border-foreground/20 text-foreground hover:border-foreground hover:bg-foreground/5"
                    >
                      {plan.cta}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  )}
                </div>
              );

              if (plan.highlight) {
                return (
                  <div
                    key={plan.name}
                    className={`relative h-full transition-all duration-700 lg:-mx-2 lg:z-10 lg:scale-105 ${visibilityClass}`}
                    style={{ transitionDelay: `${index * 100}ms` }}
                  >
                    <div className="absolute -top-4 left-8 right-8 z-20 flex justify-center">
                      <span className="inline-flex items-center gap-2 px-4 py-2 bg-foreground text-background text-xs font-mono uppercase tracking-widest">
                        <Zap className="w-3 h-3" />
                        Most Popular
                      </span>
                    </div>
                    <BorderBeam
                      size="md"
                      colorVariant="colorful"
                      strength={0.7}
                      theme="dark"
                      borderRadius={0}
                      className="h-full"
                    >
                      <div className="h-full bg-background border border-border">
                        {cardInner}
                      </div>
                    </BorderBeam>
                  </div>
                );
              }

              return (
                <div
                  key={plan.name}
                  className={`relative bg-background border border-foreground/10 transition-all duration-700 lg:first:-mr-2 lg:last:-ml-2 ${visibilityClass}`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  {cardInner}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom note with icons */}
        <div className={`mt-20 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 pt-12 border-t border-foreground/10 transition-all duration-1000 delay-500 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}>
          <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#eca8d6]" />
              Encrypted execution
            </span>
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#eca8d6]" />
              Full audit logs
            </span>
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#eca8d6]" />
              Multi-model routing
            </span>
          </div>
          <Link href="/docs" className="text-sm underline underline-offset-4 hover:text-foreground transition-colors">
            Compare all features
          </Link>
        </div>
      </div>

      <style jsx>{`
        .text-stroke {
          -webkit-text-stroke: 1.5px currentColor;
          -webkit-text-fill-color: transparent;
        }
      `}</style>
    </section>
  );
}
