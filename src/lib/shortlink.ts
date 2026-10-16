const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";

/** Generates a short, URL-friendly code that does not clash with existing ones. */
export function generateShortCode(existing: Iterable<string> = []): string {
  const taken = new Set(existing);
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    }
    if (!taken.has(code)) return code;
  }
  return Date.now().toString(36).slice(-6);
}

function baseUrl(origin?: string): string {
  if (origin) return origin.replace(/\/+$/, "");
  return typeof window !== "undefined" ? window.location.origin : "";
}

/** Full, shareable product page URL: /p/<slug>. */
export function productUrl(slug: string, origin?: string): string {
  return `${baseUrl(origin)}/p/${slug}`;
}

/** Full short link URL: /s/<code>. */
export function shortUrl(code: string, origin?: string): string {
  return `${baseUrl(origin)}/s/${code}`;
}
