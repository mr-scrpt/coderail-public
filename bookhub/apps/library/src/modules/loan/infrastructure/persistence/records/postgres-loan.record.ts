import { eq, sql } from "drizzle-orm";
import { bigint, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { AppErrors } from "@packages/core";
import type { PostgresConstraints, PostgresGuard, PostgresInsertRow } from "@packages/persistence-postgres";
import { LOAN_ERROR_DOMAIN, LOAN_ERROR_REASONS } from "../../../application/constants/loan.constant-error-codes";

export const POSTGRES_LOAN_TABLE = pgTable(
  "loans",
  {
    id: uuid("id").primaryKey(),
    seq: bigint("seq", { mode: "number" }).generatedAlwaysAsIdentity(),
    bookId: uuid("book_id").notNull(),
    memberId: text("member_id").notNull(),
    status: text("status", { enum: ["ACTIVE", "RETURNED"] }).notNull(),
    issuedAt: timestamp("issued_at", { precision: 3, withTimezone: true, mode: "date" }).notNull(),
    dueAt: timestamp("due_at", { precision: 3, withTimezone: true, mode: "date" }).notNull(),
  },
  (table) => [uniqueIndex("loans_one_active_per_book").on(table.bookId).where(sql`${table.status} = 'ACTIVE'`)],
);

export type PostgresLoanRecord = typeof POSTGRES_LOAN_TABLE.$inferSelect;

export const POSTGRES_LOAN_CONSTRAINTS = {
  loans_pkey: {
    violation: (record) =>
      AppErrors.alreadyExists(`loan ${record.id} already exists`, {
        reason: LOAN_ERROR_REASONS.LOAN_ALREADY_EXISTS,
        domain: LOAN_ERROR_DOMAIN,
      }),
  },
  loans_one_active_per_book: {
    violation: (record) =>
      AppErrors.failedPrecondition(`book ${record.bookId} is already loaned`, {
        reason: LOAN_ERROR_REASONS.BOOK_ALREADY_LOANED,
        domain: LOAN_ERROR_DOMAIN,
      }),
  },
} as const satisfies PostgresConstraints<PostgresInsertRow<typeof POSTGRES_LOAN_TABLE>>;

export const POSTGRES_LOAN_GUARDS = {
  active: {
    when: (table) => eq(table.status, "ACTIVE"),
    otherwise: (record) =>
      AppErrors.failedPrecondition(`loan ${record.id} is already returned`, {
        reason: LOAN_ERROR_REASONS.LOAN_ALREADY_RETURNED,
        domain: LOAN_ERROR_DOMAIN,
      }),
  } satisfies PostgresGuard<typeof POSTGRES_LOAN_TABLE, PostgresLoanRecord>,
  activeWithDueAt: (currentDueAt: string): PostgresGuard<typeof POSTGRES_LOAN_TABLE, PostgresLoanRecord> => ({
    // and() from drizzle is typed as SQL | undefined, but the condition needs SQL: the two comparisons are joined with a template.
    when: (table) => sql`${eq(table.status, "ACTIVE")} and ${eq(table.dueAt, new Date(currentDueAt))}`,
    otherwise: (record) =>
      AppErrors.aborted(`loan ${record.id} changed since it was read, read it again and retry`, {
        reason: LOAN_ERROR_REASONS.LOAN_CHANGED_CONCURRENTLY,
        domain: LOAN_ERROR_DOMAIN,
      }),
  }),
} as const;
