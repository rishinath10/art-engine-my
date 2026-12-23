import { legal } from '../data/site';

export interface Enquiry {
  form: 'contact' | 'project';
  name: string;
  email: string;
  message: string;
  company?: string;
  type?: string;
  budget?: string;
  timeline?: string;
  /** Hidden field. Only bots fill it in. */
  website?: string;
}

const elsewhere = `email ${legal.email} or WhatsApp ${legal.phone}`;

const messages: Record<string, string> = {
  email: "That email address doesn't look right. Please check it and send again.",
  missing: 'Please fill in your name, email and message.',
  busy: `We've had a few messages from you already. Please ${elsewhere} instead.`,
};

/** Resolves once we have the enquiry; otherwise throws with wording fit to show. */
export async function sendEnquiry(enquiry: Enquiry): Promise<void> {
  let error = '';
  try {
    const res = await fetch('/api/enquiry.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiry),
      signal: AbortSignal.timeout(30_000),
    });
    const body = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok && body.ok) return;
    error = body.error ?? '';
  } catch {
    // Offline, timed out, or not JSON: all the same to the person waiting.
  }
  throw new Error(messages[error] ?? `Sorry, that didn't send. Please try again, or ${elsewhere}.`);
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
