"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="border border-border bg-card p-10 flex flex-col items-start gap-4">
        <span className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
          <Check className="w-6 h-6 text-primary" />
        </span>
        <h2 className="text-2xl font-display">Thanks — we&apos;ll be in touch.</h2>
        <p className="text-muted-foreground leading-relaxed">
          Your message has reached the Northstar team. We typically respond within one business day.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border border-border bg-card p-8 lg:p-10 flex flex-col gap-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Name</span>
          <input
            name="name"
            required
            placeholder="Your name"
            className="border border-border bg-background px-4 py-3 text-base outline-none focus:border-primary transition-colors"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Email</span>
          <input
            name="email"
            type="email"
            required
            placeholder="you@company.com"
            className="border border-border bg-background px-4 py-3 text-base outline-none focus:border-primary transition-colors"
          />
        </label>
      </div>
      <label className="flex flex-col gap-2 text-sm">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Company</span>
        <input
          name="company"
          placeholder="Company (optional)"
          className="border border-border bg-background px-4 py-3 text-base outline-none focus:border-primary transition-colors"
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">How can we help?</span>
        <textarea
          name="message"
          required
          rows={5}
          placeholder="Tell us what you're building..."
          className="border border-border bg-background px-4 py-3 text-base outline-none focus:border-primary transition-colors resize-none"
        />
      </label>
      <Button size="lg" className="self-start rounded-full px-8 h-12">
        Send message
      </Button>
    </form>
  );
}
