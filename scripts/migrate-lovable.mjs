// One-time migration: copy the `beats` table from Lovable Cloud (Supabase) to Turso.
// Idempotent (upsert by id) — safe to re-run.
//
// Usage:
//   node --env-file=.env scripts/migrate-lovable.mjs
// Set LOVABLE_SERVICE_ROLE_KEY in .env to include drafts; otherwise the public
// (publishable) key is used and only published beats are copied.
import { readFileSync } from "node:fs";
import { createClient } from "@libsql/client";

const LOVABLE_URL = "https://c--e7a0ebbd-bcd7-419e-81f5-b174304c7ce6-prod.lovable.cloud";
const LOVABLE_PUBLISHABLE_KEY = "sb_publishable_eoFoec2G9mm1nkC6CohH3Q_f5--hOhG";

function loadEnv() {
  try {
    const text = readFileSync(new URL("../.env", import.meta.url), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
      if (!m) continue;
      let v = m[2];
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      if (!process.env[m[1]]) process.env[m[1]] = v;
    }
  } catch {
    /* no .env file */
  }
}

loadEnv();

const serviceKey = process.env.LOVABLE_SERVICE_ROLE_KEY?.trim();
const apiKey = serviceKey || LOVABLE_PUBLISHABLE_KEY;
console.log(
  serviceKey
    ? "Using service_role key (all rows incl. drafts)."
    : "No service_role key set — copying only published beats.",
);

const res = await fetch(`${LOVABLE_URL}/rest/v1/beats?select=*`, {
  headers: { apikey: apiKey, Authorization: `Bearer ${apiKey}` },
});
if (!res.ok) {
  throw new Error(`Lovable REST ${res.status}: ${await res.text()}`);
}
const rows = await res.json();
console.log(`Fetched ${rows.length} row(s) from Lovable Cloud.`);

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

await db.execute(`CREATE TABLE IF NOT EXISTS beats (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'draft',
  data TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`);
await db.execute(`CREATE INDEX IF NOT EXISTS beats_status_idx ON beats (status)`);

for (const row of rows) {
  const data = typeof row.data === "string" ? row.data : JSON.stringify(row.data);
  await db.execute({
    sql: `INSERT INTO beats (id, status, data, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            status = excluded.status,
            data = excluded.data,
            updated_at = excluded.updated_at`,
    args: [
      row.id,
      row.status ?? "draft",
      data,
      row.created_at ?? new Date().toISOString(),
      row.updated_at ?? new Date().toISOString(),
    ],
  });
}

const check = await db.execute("SELECT COUNT(*) AS n FROM beats");
console.log(`Done. beats in Turso: ${check.rows[0].n}.`);
