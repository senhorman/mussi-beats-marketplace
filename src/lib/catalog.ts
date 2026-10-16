import { queryOptions, useQuery } from "@tanstack/react-query";
import { DEFAULT_SETTINGS } from "./config";
import { DEMO_BEATS, DEMO_LICENSES } from "./demo-data";
import { fb, firebaseConfigured } from "./firebase";
import type { Beat, License, StoreSettings } from "./types";

export interface Catalog {
  source: "demo" | "firebase" | "local";
  beats: Beat[];
  licenses: License[];
  settings: StoreSettings;
}

export const PUBLISHED_CATALOG_KEY = "mussi_catalog_v1";

export interface PublishedCatalog {
  beats: Beat[];
  licenses: License[];
}

/** Catalog published by the owner from the admin panel (kept in this browser). */
export function loadPublishedCatalog(): PublishedCatalog | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = JSON.parse(localStorage.getItem(PUBLISHED_CATALOG_KEY) ?? "null") as unknown;
    if (
      raw &&
      typeof raw === "object" &&
      Array.isArray((raw as PublishedCatalog).beats) &&
      Array.isArray((raw as PublishedCatalog).licenses)
    ) {
      return raw as PublishedCatalog;
    }
  } catch {
    /* ignore corrupt payload */
  }
  return null;
}

export function savePublishedCatalog(catalog: PublishedCatalog): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PUBLISHED_CATALOG_KEY, JSON.stringify(catalog));
}

async function loadCatalog(): Promise<Catalog> {
  try {
    const { fetchPublishedBeats } = await import("./beats-db");
    const beats = await fetchPublishedBeats();
    if (beats.length) {
      return { source: "local", beats, licenses: DEMO_LICENSES, settings: DEFAULT_SETTINGS };
    }
  } catch (e) {
    console.error("catalog load failed", e);
  }
  return { source: "demo", beats: DEMO_BEATS, licenses: DEMO_LICENSES, settings: DEFAULT_SETTINGS };
}

export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: loadCatalog,
  staleTime: 60_000,
});

export function useCatalog() {
  return useQuery(catalogQuery);
}

export function priceFor(beat: Beat, lic: License): number {
  return beat.licensePrices?.[lic.id] ?? lic.priceCents;
}

export function licensesFor(beat: Beat, licenses: License[]): License[] {
  return licenses
    .filter((l) => l.active && !beat.disabledLicenses?.includes(l.id))
    .filter((l) => beat.status === "published")
    .sort((a, b) => a.order - b.order);
}

export function startingPrice(beat: Beat, licenses: License[]): number | null {
  if (typeof beat.priceCents === "number" && beat.priceCents > 0) return beat.priceCents;
  const ls = licensesFor(beat, licenses);
  if (!ls.length) return null;
  return Math.min(...ls.map((l) => priceFor(beat, l)));
}
