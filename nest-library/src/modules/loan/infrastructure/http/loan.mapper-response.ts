import type { CreatedLoanOutcome } from "../../application/created-loan.outcome";
import type { LoanDtoResponse } from "./loan.dto-response";

export const loanMapperResponse = {
  toCreatedLoanResponse(outcome: CreatedLoanOutcome): LoanDtoResponse {
    return { id: outcome.id, bookId: outcome.bookId, memberId: outcome.memberId, issuedAt: outcome.issuedAt };
  },
};
