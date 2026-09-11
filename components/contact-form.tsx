"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { submitContact } from "@/app/actions/contact";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const form = event.currentTarget;
    const data = new FormData(form);
    const result = await submitContact({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      company: String(data.get("company") ?? ""),
      message: String(data.get("message") ?? ""),
    });
    setPending(false);
    if (result.ok) {
      setSubmitted(true);
    } else {
      setError(result.error);
    }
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
            autoComplete="name"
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
            autoComplete="email"
            inputMode="email"
            placeholder="you@company.com"
            className="border border-border bg-background px-4 py-3 text-base outline-none focus:border-primary transition-colors"
          />
        </label>
      </div>
      <label className="flex flex-col gap-2 text-sm">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Company</span>
        <input
          name="company"
          autoComplete="organization"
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
          enterKeyHint="enter"
          placeholder="Tell us what you're building..."
          className="border border-border bg-background px-4 py-3 text-base outline-none focus:border-primary transition-colors resize-none"
        />
      </label>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button size="lg" disabled={pending} className="self-start rounded-full px-8 h-12">
        {pending ? "Sending..." : "Send message"}
      </Button>
    </form>
  );
}
