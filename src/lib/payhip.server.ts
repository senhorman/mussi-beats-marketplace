import type { Beat } from "./types";

/**
 * Payhip does not expose product prices through its public API (only coupons
 * and license keys) and its product pages sit behind Cloudflare, which blocks
 * plain server-side requests. We therefore read the public product page through
 * a lightweight text proxy and cache the parsed price.
 */

const CACHE_TTL_MS = 60 * 60 * 1000; // 1h for a successful read
const NEGATIVE_TTL_MS = 5 * 60 * 1000; // retry failures after 5 min
const FETCH_TIMEOUT_MS = 20_000;

const cache = new Map<string, { cents: number | null; expiresAt: number }>();

function parsePriceCents(text: string): number | null {
  // First "$1,234.56" style amount on the page is the product's price.
  const value = text.match(/\$\s?([0-9][0-9,]*\.[0-9]{2})/)?.[1];
  if (!value) return null;
  const cents = Math.round(Number.parseFloat(value.replace(/,/g, "")) * 100);
  return Number.isFinite(cents) && cents > 0 ? cents : null;
}

async function readProductPage(url: string): Promise<string | null> {
  const res = await fetch(`https://r.jina.ai/${url}`, {
    headers: { accept: "text/plain" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) return null;
  return res.text();
}

/** Current price of a Payhip product in cents, or null when unavailable. */
export async function getPayhipPriceCents(url: string): Promise<number | null> {
  const key = url.trim();
  if (!key) return null;

  const now = Date.now();
  const cached = cache.get(key);
  if (cached && cached.expiresAt > now) return cached.cents;

  let cents: number | null = null;
  try {
    const html = await readProductPage(key);
    if (html) cents = parsePriceCents(html);
  } catch (error) {
    console.error("payhip price fetch failed", url, error);
  }

  cache.set(key, {
    cents,
    expiresAt: now + (cents ? CACHE_TTL_MS : NEGATIVE_TTL_MS),
  });
  return cents;
}

/**
 * Overrides each beat's displayed price with the live Payhip price when it can
 * be read; beats without a reachable Payhip product keep their stored price.
 */
export async function enrichWithPayhipPrices(items: Beat[]): Promise<Beat[]> {
  return Promise.all(
    items.map(async (beat) => {
      if (!beat.payhipUrl) return beat;
      const cents = await getPayhipPriceCents(beat.payhipUrl);
      return cents ? { ...beat, priceCents: cents } : beat;
    }),
  );
}
