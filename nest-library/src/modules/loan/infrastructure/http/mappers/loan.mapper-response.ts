import type { LoanOutcome } from "../../../application/commands/loan.outcome";
import type { LoanView } from "../../../application/queries/loan.view";
import type { LoanEventView } from "../../../application/queries/loan-event.view";
import type { Page } from "../../../../../shared/kernel/page";
import type { LoanDtoResponse, LoanPageDtoResponse } from "../dto/loan.dto-response";
import type { LoanEventPageDtoResponse } from "../dto/loan-event.dto-response";

export const loanMapperResponse = {
  toLoanOutcomeResponse(outcome: LoanOutcome): LoanDtoResponse {
    return {
      id: outcome.id,
      bookId: outcome.bookId,
      memberId: outcome.memberId,
      status: outcome.status,
      issuedAt: outcome.issuedAt,
      dueAt: outcome.dueAt,
    };
  },
  toLoanResponse(view: LoanView): LoanDtoResponse {
    return {
      id: view.id,
      bookId: view.bookId,
      memberId: view.memberId,
      status: view.status,
      issuedAt: view.issuedAt,
      dueAt: view.dueAt,
    };
  },
  toLoanPageResponse(page: Page<LoanView>): LoanPageDtoResponse {
    return {
      items: page.items.map((view) => ({
        id: view.id,
        bookId: view.bookId,
        memberId: view.memberId,
        status: view.status,
        issuedAt: view.issuedAt,
        dueAt: view.dueAt,
      })),
      nextPageToken: page.nextPageToken,
      totalSize: page.totalSize,
    };
  },
  toLoanEventPageResponse(page: Page<LoanEventView>): LoanEventPageDtoResponse {
    return {
      items: page.items.map((view) => ({ id: view.id, loanId: view.loanId, kind: view.kind, occurredAt: view.occurredAt })),
      nextPageToken: page.nextPageToken,
      totalSize: page.totalSize,
    };
  },
};
