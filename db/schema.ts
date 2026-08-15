import { sql } from "drizzle-orm";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const commercialRecords = sqliteTable("commercial_records", {
  ref: text("ref").primaryKey(),
  buyer: text("buyer").notNull(),
  seller: text("seller").notNull(),
  role: text("role").notNull(),
  payload: text("payload").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, table => [index("idx_commercial_records_updated_at").on(table.updatedAt)]);
