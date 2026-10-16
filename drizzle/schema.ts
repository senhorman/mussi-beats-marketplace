import { sql } from "drizzle-orm";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const beats = sqliteTable(
  "beats",
  {
    id: text("id").primaryKey(),
    status: text("status").notNull().default("draft"),
    data: text("data").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("beats_status_idx").on(table.status)],
);

export type BeatRow = typeof beats.$inferSelect;
export type NewBeatRow = typeof beats.$inferInsert;
