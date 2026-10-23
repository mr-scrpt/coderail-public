import { expect, it } from "vitest";
import { LoanSchema } from "../../../../../src/modules/loan/domain/loan.entity";
import type { Loan } from "../../../../../src/modules/loan/domain/loan.entity";
import { loanNormalizer } from "../../../../../src/modules/loan/domain/loan.normalizer";

const LOAN: Loan = {
  id: "0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d02",
  bookId: "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01",
  memberId: "member-1",
  status: "ACTIVE",
  issuedAt: "2026-10-19T10:00:00.000Z",
  dueAt: "2026-11-02T10:00:00.000Z",
};

it("loan schema accepts a valid loan", () => {
  expect(LoanSchema.safeParse(LOAN).success).toBe(true);
});

it.each([
  ["memberId of 100 characters", { memberId: "m".repeat(100) }],
  ["status RETURNED", { status: "RETURNED" }],
  ["issuedAt without milliseconds", { issuedAt: "2026-10-19T10:00:00Z" }],
])("loan schema accepts %s", (_name, patch) => {
  expect(LoanSchema.safeParse({ ...LOAN, ...patch }).success).toBe(true);
});

it.each([
  ["id", { id: "not-a-uuid" }],
  ["bookId", { bookId: "book-1" }],
  ["memberId", { memberId: "" }],
  ["memberId", { memberId: "m".repeat(101) }],
  ["status", { status: "LOST" }],
  ["issuedAt", { issuedAt: "2026-10-19" }],
  ["dueAt", { dueAt: "2026-11-02T10:00:00Z" }],
  ["dueAt", { dueAt: "next week" }],
])("loan schema refuses a bad %s: %j", (field, patch) => {
  const parsed = LoanSchema.safeParse({ ...LOAN, ...patch });

  expect(parsed.success).toBe(false);
  expect(parsed.error?.issues[0]?.path).toEqual([field]);
});

it("loan normalizer trims and lowercases id and bookId", () => {
  expect(loanNormalizer.id(" 0B9D6A3E-1C4F-4E8A-8D2B-7A5E3F9C1D02 ")).toBe("0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d02");
  expect(loanNormalizer.bookId("5F3C1F0E-7A52-4D0C-9B8E-2F6D4C1A9E01\n")).toBe("5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01");
});

it("loan normalizer trims memberId and keeps its case", () => {
  expect(loanNormalizer.memberId("  Member-1 ")).toBe("Member-1");
});
