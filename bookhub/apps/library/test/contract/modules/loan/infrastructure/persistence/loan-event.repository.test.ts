import { expect, it } from "vitest";
import type { Page, Result, SortDirection } from "@project/core";
import type { LoanEventView } from "../../../../../../src/modules/loan/application/queries/loan-event.view";
import type { ListLoanEventsQuery } from "../../../../../../src/modules/loan/application/queries/list-loan-events.query";
import { createPersistence } from "../../../../support/persistence-variant";

const LOAN_ID = "0b9d6a3e-1c4f-4e8a-8d2b-7a5e3f9c1d02";
const OCCURRED_AT = "2026-10-20T10:00:00.000Z";

function firstPage(direction: SortDirection): ListLoanEventsQuery {
  return { loanId: LOAN_ID, sort: { key: "occurredAt", direction }, page: { pageSize: 10, pageToken: "", skip: 0 } };
}

function kindsOf(listed: Result<Page<LoanEventView>>): string[] {
  return listed.ok ? listed.value.items.map((item) => item.kind) : [listed.error.reason];
}

it("loan events in one millisecond reversed by sortDir desc", async () => {
  const { loanEventRepository, loanEventQueries } = createPersistence();
  await loanEventRepository.add({ id: "2d3e4f5a-6b7c-4d8e-9f0a-1b2c3d4e5f01", loanId: LOAN_ID, kind: "ISSUED", occurredAt: OCCURRED_AT });
  await loanEventRepository.add({ id: "2d3e4f5a-6b7c-4d8e-9f0a-1b2c3d4e5f02", loanId: LOAN_ID, kind: "RETURNED", occurredAt: OCCURRED_AT });

  expect(kindsOf(await loanEventQueries.listLoanEvents(firstPage("desc")))).toEqual(["RETURNED", "ISSUED"]);
  expect(kindsOf(await loanEventQueries.listLoanEvents(firstPage("asc")))).toEqual(["ISSUED", "RETURNED"]);
});
