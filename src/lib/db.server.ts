import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";

import * as schema from "../../drizzle/schema";

// Server-only Turso (libSQL) client. Never import this from client code — it is
// loaded dynamically inside TanStack Start server functions.
function createRawClient(): Client {
  const url = process.env["TURSO_DATABASE_URL"];
  if (!url) throw new Error("Missing TURSO_DATABASE_URL environment variable");
  const authToken = process.env["TURSO_AUTH_TOKEN"];
  return authToken ? createClient({ url, authToken }) : createClient({ url });
}

function buildDb() {
  const client = createRawClient();
  return { client, db: drizzle(client, { schema }) };
}

let _instance: ReturnType<typeof buildDb> | undefined;
let _schemaReady: Promise<void> | undefined;

async function ensureSchema(client: Client): Promise<void> {
  await client.execute(`CREATE TABLE IF NOT EXISTS beats (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'draft',
    data TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  await client.execute(`CREATE INDEX IF NOT EXISTS beats_status_idx ON beats (status)`);
}

function instance() {
  if (!_instance) {
    _instance = buildDb();
    _schemaReady = ensureSchema(_instance.client);
  }
  return _instance;
}

/** Drizzle database handle. Await `ready()` once before querying. */
export function getDb() {
  return instance().db;
}

/** Ensures the connection exists and the schema has been created. */
export async function ready(): Promise<void> {
  instance();
  await _schemaReady;
}
