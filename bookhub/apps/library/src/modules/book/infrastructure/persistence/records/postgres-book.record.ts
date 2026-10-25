import { eq } from "drizzle-orm";
import { bigint, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { AppErrors } from "@packages/core";
import type { PostgresConstraints, PostgresGuard, PostgresInsertRow } from "@packages/persistence-postgres";
import { BOOK_ERROR_DOMAIN, BOOK_ERROR_REASONS } from "../../../application/constants/book.constant-error-codes";

export const POSTGRES_BOOK_TABLE = pgTable("books", {
  id: uuid("id").primaryKey(),
  seq: bigint("seq", { mode: "number" }).generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  status: text("status", { enum: ["AVAILABLE", "WITHDRAWN"] }).notNull(),
});

export type PostgresBookRecord = typeof POSTGRES_BOOK_TABLE.$inferSelect;

export const POSTGRES_BOOK_CONSTRAINTS = {
  books_pkey: {
    violation: (record) =>
      AppErrors.alreadyExists(`book ${record.id} already exists`, {
        reason: BOOK_ERROR_REASONS.BOOK_ALREADY_EXISTS,
        domain: BOOK_ERROR_DOMAIN,
      }),
  },
} as const satisfies PostgresConstraints<PostgresInsertRow<typeof POSTGRES_BOOK_TABLE>>;

export const POSTGRES_BOOK_GUARDS = {
  available: {
    when: (table) => eq(table.status, "AVAILABLE"),
    otherwise: (record) =>
      AppErrors.failedPrecondition(`book ${record.id} is already withdrawn`, {
        reason: BOOK_ERROR_REASONS.BOOK_ALREADY_WITHDRAWN,
        domain: BOOK_ERROR_DOMAIN,
      }),
  } satisfies PostgresGuard<typeof POSTGRES_BOOK_TABLE, PostgresBookRecord>,
} as const;
