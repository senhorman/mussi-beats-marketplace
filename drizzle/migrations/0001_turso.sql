-- Turso (SQLite/libSQL) schema for the Mussy beat store.
-- One row per beat; the whole Beat object is stored as JSON in `data`.
CREATE TABLE IF NOT EXISTS beats (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'draft',
  data TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS beats_status_idx ON beats (status);
