import { desc, eq } from "drizzle-orm";

import { beats } from "../../drizzle/schema";
import { getDb, ready } from "./db.server";
import type { Beat } from "./types";

function rowToBeat(row: { id: string; data: string }): Beat {
  return { ...(JSON.parse(row.data) as Beat), id: row.id };
}

/** Public, published beats (visible to every visitor). */
export async function listPublished(): Promise<Beat[]> {
  await ready();
  const rows = await getDb()
    .select({ id: beats.id, data: beats.data })
    .from(beats)
    .where(eq(beats.status, "published"))
    .orderBy(desc(beats.createdAt));
  const { enrichWithPayhipPrices } = await import("./payhip.server");
  return enrichWithPayhipPrices(rows.map(rowToBeat));
}

/** Every beat incl. drafts. Admin only. */
export async function listAll(): Promise<Beat[]> {
  await ready();
  const rows = await getDb()
    .select({ id: beats.id, data: beats.data })
    .from(beats)
    .orderBy(desc(beats.createdAt));
  return rows.map(rowToBeat);
}

export async function upsertBeat(beat: Beat): Promise<void> {
  await ready();
  const serialized = JSON.stringify(beat);
  const now = new Date().toISOString();
  await getDb()
    .insert(beats)
    .values({ id: beat.id, status: beat.status, data: serialized, updatedAt: now })
    .onConflictDoUpdate({
      target: beats.id,
      set: { status: beat.status, data: serialized, updatedAt: now },
    });
}

export async function removeBeat(id: string): Promise<void> {
  await ready();
  await getDb().delete(beats).where(eq(beats.id, id));
}

/** Resolve a published beat from its shareable short code. */
export async function findByShortCode(code: string): Promise<Beat | null> {
  const published = await listPublished();
  const target = code.toLowerCase();
  return published.find((b) => b.shortCode?.toLowerCase() === target) ?? null;
}
