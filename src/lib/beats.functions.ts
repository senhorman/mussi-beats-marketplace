import { createServerFn } from "@tanstack/react-start";

import type { Beat } from "./types";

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
  .validator((beat: Beat) => beat)
  .handler(async ({ data }) => {
    await ensureAdmin();
    const { upsertBeat } = await import("./beats.server");
    await upsertBeat(data);
  });

export const deleteBeat = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data }) => {
    await ensureAdmin();
    const { removeBeat } = await import("./beats.server");
    await removeBeat(data);
  });

/** Persist a beat with an assigned short code (admin only). */
export const assignShortCode = createServerFn({ method: "POST" })
  .validator((beat: Beat) => beat)
  .handler(async ({ data }) => {
    await ensureAdmin();
    const { upsertBeat } = await import("./beats.server");
    await upsertBeat(data);
  });

/** Resolve a published beat from its shareable short code. */
export const findBeatByShortCode = createServerFn({ method: "POST" })
  .validator((code: string) => code)
  .handler(async ({ data }) => {
    const { findByShortCode } = await import("./beats.server");
    return findByShortCode(data);
  });
