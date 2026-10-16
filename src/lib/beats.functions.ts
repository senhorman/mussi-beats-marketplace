import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { Beat } from "./types";

const localizedTextSchema = z.object({ en: z.string(), pt: z.string() });

const beatSchema = z.object({
  id: z.string().min(1).max(100),
  slug: z.string().min(1).max(200),
  title: z.string().min(1).max(300),
  description: localizedTextSchema,
  genre: z.string().max(100),
  vibe: z.string().max(100),
  tags: z.array(z.string().max(50)).max(100),
  bpm: z.number(),
  musicalKey: z.string().max(20).optional(),
  durationSec: z.number(),
  releasedAt: z.string().max(40),
  featured: z.boolean(),
  status: z.enum(["draft", "published", "archived", "sold"]),
  coverUrl: z.string().max(12_000_000).optional(),
  coverHue: z.number(),
  previewUrl: z.string().max(2000).optional(),
  youtubeId: z.string().max(200).optional(),
  popularity: z.number(),
  demo: z.boolean().optional(),
  licensePrices: z.record(z.string(), z.number()).optional(),
  disabledLicenses: z.array(z.string()).optional(),
  notes: z.string().max(10_000).optional(),
  shortCode: z.string().max(32).optional(),
  payhipUrl: z.string().max(2000).optional(),
  priceCents: z.number().optional(),
});

const idSchema = z.string().min(1).max(100);
const shortCodeSchema = z.string().min(1).max(32);

async function ensureAdmin(): Promise<void> {
  const { requireAdmin } = await import("./auth.server");
  requireAdmin();
}

/** Public: published beats only. */
export const fetchPublishedBeats = createServerFn({ method: "GET" }).handler(async () => {
  const { listPublished } = await import("./beats.server");
  return listPublished();
});

/** Admin: every beat incl. drafts. */
export const fetchAllBeatsAdmin = createServerFn({ method: "POST" }).handler(async () => {
  await ensureAdmin();
  const { listAll } = await import("./beats.server");
  return listAll();
});

export const saveBeat = createServerFn({ method: "POST" })
  .validator((beat: unknown) => beatSchema.parse(beat) as Beat)
  .handler(async ({ data }) => {
    await ensureAdmin();
    const { upsertBeat } = await import("./beats.server");
    await upsertBeat(data);
  });

export const deleteBeat = createServerFn({ method: "POST" })
  .validator((id: unknown) => idSchema.parse(id))
  .handler(async ({ data }) => {
    await ensureAdmin();
    const { removeBeat } = await import("./beats.server");
    await removeBeat(data);
  });

/** Persist a beat with an assigned short code (admin only). */
export const assignShortCode = createServerFn({ method: "POST" })
  .validator((beat: unknown) => beatSchema.parse(beat) as Beat)
  .handler(async ({ data }) => {
    await ensureAdmin();
    const { upsertBeat } = await import("./beats.server");
    await upsertBeat(data);
  });

/** Resolve a published beat from its shareable short code. */
export const findBeatByShortCode = createServerFn({ method: "POST" })
  .validator((code: unknown) => shortCodeSchema.parse(code))
  .handler(async ({ data }) => {
    const { findByShortCode } = await import("./beats.server");
    return findByShortCode(data);
  });
