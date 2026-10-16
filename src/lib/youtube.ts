/**
 * Helpers for the masked YouTube preview.
 *
 * The store plays the owner's own YouTube uploads as audio only: the official
 * IFrame Player API is embedded but visually hidden behind the cover art. No
 * audio file is ripped or re-hosted.
 */

const ID_RE = /^[A-Za-z0-9_-]{11}$/;

/** Accepts a bare video id or any common YouTube URL and returns the 11-char id. */
export function parseYoutubeId(input: string | undefined | null): string | null {
  if (!input) return null;
  const value = input.trim();
  if (!value) return null;
  if (ID_RE.test(value)) return value;

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/(?:embed|shorts|live)\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = re.exec(value);
    if (m && m[1]) return m[1];
  }
  return null;
}

export function youtubeThumbnail(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}
