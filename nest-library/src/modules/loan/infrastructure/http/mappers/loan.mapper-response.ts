import type { CreatedLoanOutcome } from "../../../application/mutations/created-loan.outcome";
import type { LoanView } from "../../../application/queries/loan.view";
import type { Page } from "../../../../../shared/kernel/page";
import type { LoanDtoResponse, LoanPageDtoResponse } from "../dto/loan.dto-response";

export const loanMapperResponse = {
  toCreatedLoanResponse(outcome: CreatedLoanOutcome): LoanDtoResponse {
    return { id: outcome.id, bookId: outcome.bookId, memberId: outcome.memberId, issuedAt: outcome.issuedAt };
  },
  toLoanResponse(view: LoanView): LoanDtoResponse {
    return { id: view.id, bookId: view.bookId, memberId: view.memberId, issuedAt: view.issuedAt };
  },
  toLoanPageResponse(page: Page<LoanView>): LoanPageDtoResponse {
    return {
      items: page.items.map((view) => ({ id: view.id, bookId: view.bookId, memberId: view.memberId, issuedAt: view.issuedAt })),
      nextPageToken: page.nextPageToken,
      totalSize: page.totalSize,
    };
  },
};
