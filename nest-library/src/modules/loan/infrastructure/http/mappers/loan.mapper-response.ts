import type { CreatedLoanOutcome } from "../../../application/mutations/created-loan.outcome";
import type { LoanDtoResponse } from "../dto/loan.dto-response";

export const loanMapperResponse = {
  toCreatedLoanResponse(outcome: CreatedLoanOutcome): LoanDtoResponse {
    return { id: outcome.id, bookId: outcome.bookId, memberId: outcome.memberId, issuedAt: outcome.issuedAt };
  },
};
