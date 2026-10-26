import { jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export const POSTGRES_OPERATION_KEYS_TABLE = pgTable(
  "processed_operations",
  {
    operation: text("operation").notNull(),
    operationKey: text("operation_key").notNull(),
    fingerprint: text("fingerprint").notNull(),
    outcome: jsonb("outcome"),
    claimedAt: timestamp("claimed_at", { precision: 3, withTimezone: true, mode: "date" }).notNull(),
  },
  (t) => [primaryKey({ name: "processed_operations_pkey", columns: [t.operation, t.operationKey] })],
);
