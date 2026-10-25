import { bigint, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { AppErrors, ERROR_REASONS } from "@packages/core";
import { PROJECT } from "@packages/identity";
import type { PostgresConstraints, PostgresInsertRow } from "@packages/persistence-postgres";

export const POSTGRES_LOAN_EVENT_TABLE = pgTable("loan_events", {
  id: uuid("id").primaryKey(),
  seq: bigint("seq", { mode: "number" }).generatedAlwaysAsIdentity(),
  loanId: uuid("loan_id").notNull(),
  kind: text("kind", { enum: ["ISSUED", "RETURNED", "RENEWED"] }).notNull(),
  occurredAt: timestamp("occurred_at", { precision: 3, withTimezone: true, mode: "date" }).notNull(),
});

export type PostgresLoanEventRecord = typeof POSTGRES_LOAN_EVENT_TABLE.$inferSelect;

export const POSTGRES_LOAN_EVENT_CONSTRAINTS = {
  loan_events_pkey: {
    violation: (record) =>
      AppErrors.internal(`loan event ${record.id} collides with an existing one`, {
        reason: ERROR_REASONS.INTERNAL_ERROR,
        domain: PROJECT.name,
      }),
  },
} as const satisfies PostgresConstraints<PostgresInsertRow<typeof POSTGRES_LOAN_EVENT_TABLE>>;
