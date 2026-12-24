import { useEffect, useState } from 'react';
import { legal } from '../data/site';

export interface Shop {
  open: boolean;
  /** Stripe test keys are in place and this visitor has the test link. */
  test: boolean;
  /** Where customers manage a monthly plan. Blank until it is set up. */
  portal: string;
}

const endpoint = '/api/checkout.php';
const elsewhere = `email ${legal.email} or WhatsApp ${legal.phone}`;

/** The owner's way in while the shop is in test mode. Never stored. */
const testCode = () => new URLSearchParams(window.location.search).get('test');

/** Null until the server answers. */
export function useShop(): Shop | null {
  const [shop, setShop] = useState<Shop | null>(null);

  useEffect(() => {
    const code = testCode();
    const controller = new AbortController();
    fetch(endpoint + (code ? `?test=${encodeURIComponent(code)}` : ''), { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<Shop>) : Promise.reject(new Error())))
      .then(setShop)
      .catch(() => {
        if (!controller.signal.aborted) setShop({ open: false, test: false, portal: '' });
      });
    return () => controller.abort();
  }, []);

  return shop;
}

const messages: Record<string, string> = {
  closed: `Online payment is not open yet. Please ${elsewhere} and we will invoice you.`,
  busy: `You have opened checkout many times in the last hour. Please ${elsewhere} instead.`,
};

/** Resolves to the Stripe page to send the customer to; otherwise throws wording fit to show. */
export async function openCheckout(slug: string): Promise<string> {
  let error = '';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, test: testCode() }),
      signal: AbortSignal.timeout(40_000),
    });
    const body = (await res.json()) as { url?: string; error?: string };
    if (res.ok && body.url) return body.url;
    error = body.error ?? '';
  } catch {
    // Offline, timed out, or not JSON: all the same to the person waiting.
  }
  throw new Error(messages[error] ?? `Checkout did not open, and nothing was charged. Please try again, or ${elsewhere}.`);
}
