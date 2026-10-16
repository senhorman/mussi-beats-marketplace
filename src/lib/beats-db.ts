import { supabase } from "@/integrations/supabase/client";
import type { Beat, FileKind } from "./types";

type Downloads = Partial<Record<FileKind, string>>;

/** Public, published beats (visible to every visitor). */
export async function fetchPublishedBeats(): Promise<Beat[]> {
  const { data, error } = await supabase
    .from("beats")
    .select("id, data")
    .eq("status", "published")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => ({ ...(r.data as unknown as Beat), id: r.id }));
}

/** Every beat incl. drafts, with private download links. Admin only (RLS). */
export async function fetchAllBeatsAdmin(): Promise<Beat[]> {
  const [{ data, error }, { data: dl }] = await Promise.all([
    supabase.from("beats").select("id, data").order("created_at", { ascending: false }),
    supabase.from("beat_downloads").select("beat_id, links"),
  ]);
  if (error) throw error;
  const links = new Map((dl ?? []).map((d) => [d.beat_id, d.links as Downloads]));
  return (data ?? []).map((r) => ({
    ...(r.data as unknown as Beat),
    id: r.id,
    downloads: links.get(r.id) ?? {},
  }));
}

export async function saveBeat(beat: Beat): Promise<void> {
  const { downloads, ...pub } = beat;
  const { error } = await supabase.from("beats").upsert({
    id: beat.id,
    status: beat.status,
    data: pub as never,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  const { error: e2 } = await supabase
    .from("beat_downloads")
    .upsert({ beat_id: beat.id, links: (downloads ?? {}) as never });
  if (e2) throw e2;
}

export async function deleteBeat(id: string): Promise<void> {
  const { error } = await supabase.from("beats").delete().eq("id", id);
  if (error) throw error;
}

/** Resolve a published beat from its shareable short code. */
export async function findBeatByShortCode(code: string): Promise<Beat | null> {
  const beats = await fetchPublishedBeats();
  const target = code.toLowerCase();
  return beats.find((b) => b.shortCode?.toLowerCase() === target) ?? null;
}

/** Persist only the short code on the beat's public data (keeps private links intact). */
export async function assignShortCode(beat: Beat, code: string): Promise<void> {
  const { downloads, ...pub } = beat;
  void downloads;
  const { error } = await supabase
    .from("beats")
    .update({ data: { ...pub, shortCode: code } as never, updated_at: new Date().toISOString() })
    .eq("id", beat.id);
  if (error) throw error;
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return false;
  const { data } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
  return Boolean(data);
}

/** Resize an uploaded photo to a compact JPEG data URL (max 700px). */
export function imageFileToDataUrl(file: File, max = 700): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => reject(new Error("Invalid image"));
    img.src = url;
  });
}
