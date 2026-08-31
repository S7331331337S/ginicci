"use server";

import { pool } from "@/lib/db";

export type ContactResult = { ok: true } | { ok: false; error: string };

export async function submitContact(formData: {
  name: string;
  email: string;
  company?: string;
  message: string;
}): Promise<ContactResult> {
  const name = formData.name?.trim();
  const email = formData.email?.trim().toLowerCase();
  const company = formData.company?.trim() || null;
  const message = formData.message?.trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!message) {
    return { ok: false, error: "Please tell us how we can help." };
  }

  try {
    await pool.query(
      `insert into public.leads (name, email, business, transcript) values ($1, $2, $3, $4)`,
      [name || null, email, company, message]
    );
    return { ok: true };
  } catch (error) {
    console.log("[v0] submitContact error:", error instanceof Error ? error.message : String(error));
    return { ok: false, error: "Something went wrong. Please try again or email sales@ginicci.com." };
  }
}
