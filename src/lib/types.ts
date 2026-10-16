export type L = { en: string; pt: string };

export const LICENSE_TEXT_FIELDS = [
  "summary",
  "rights",
  "limits",
  "streams",
  "credit",
  "monetization",
  "restrictions",
  "delivery",
  "terms",
] as const;
export type LicenseTextField = (typeof LICENSE_TEXT_FIELDS)[number];

export interface License extends Record<LicenseTextField, L> {
  id: string;
  order: number;
  name: L;
  priceCents: number;
  active: boolean;
  exclusive: boolean;
  demo?: boolean;
}

export type BeatStatus = "draft" | "published" | "archived" | "sold";

export interface Beat {
  id: string;
  slug: string;
  title: string;
  description: L;
  genre: string;
  vibe: string;
  tags: string[];
  bpm: number;
  musicalKey?: string;
  durationSec: number;
  releasedAt: string;
  featured: boolean;
  status: BeatStatus;
  coverUrl?: string | undefined;
  coverHue: number;
  /** Direct audio preview URL (mp3). Used when there is no YouTube source. */
  previewUrl?: string;
  /** YouTube video id (or full URL) used as the masked audio preview. */
  youtubeId?: string;
  popularity: number;
  demo?: boolean;
  licensePrices?: Record<string, number>;
  disabledLicenses?: string[];
  notes?: string;
  /** Stable short code used for the shareable short link (/s/<code>). */
  shortCode?: string | undefined;
  /** Payhip product link used for direct purchase. */
  payhipUrl?: string | undefined;
  /** Main price shown for this beat (cents, USD). */
  priceCents?: number | undefined;
}

export interface StoreSettings {
  artistName: string;
  tagline: L;
  about: L;
  contactEmail: string;
  instagram: string;
  youtube: string;
  tiktok: string;
  sellerCountry: string;
  terms: L;
  privacy: L;
}

export type OrderStatus = "pending" | "paid" | "failed" | "canceled" | "refunded";
