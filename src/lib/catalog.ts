import { queryOptions, useQuery } from "@tanstack/react-query";
import { DEFAULT_SETTINGS } from "./config";
import { DEMO_BEATS, DEMO_LICENSES } from "./demo-data";
import { fb, firebaseConfigured } from "./firebase";
import type { Beat, License, StoreSettings } from "./types";

export interface Catalog {
  source: "demo" | "firebase";
  beats: Beat[];
  licenses: License[];
  settings: StoreSettings;
}

async function loadCatalog(): Promise<Catalog> {
  if (!firebaseConfigured) {
    return { source: "demo", beats: DEMO_BEATS, licenses: DEMO_LICENSES, settings: DEFAULT_SETTINGS };
  }
  const { db, fs } = await fb();
  const [b, l, s] = await Promise.all([
    fs.getDocs(fs.query(fs.collection(db, "beats"), fs.where("status", "==", "published"))),
    fs.getDocs(fs.query(fs.collection(db, "licenses"), fs.where("active", "==", true))),
    fs.getDoc(fs.doc(db, "storeSettings", "public")),
  ]);
  return {
    source: "firebase",
    beats: b.docs.map((d: any) => ({ ...(d.data() as Beat), id: d.id })),
    licenses: l.docs.map((d: any) => ({ ...(d.data() as License), id: d.id })),
    settings: { ...DEFAULT_SETTINGS, ...((s.data() as Partial<StoreSettings>) ?? {}) },
  };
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
  const ls = licensesFor(beat, licenses);
  if (!ls.length) return null;
  return Math.min(...ls.map((l) => priceFor(beat, l)));
}
