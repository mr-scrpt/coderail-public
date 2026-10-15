import { Module } from "@nestjs/common";
import { provideHttpReplier } from "../../shared/infrastructure/http/http-replier";
import { MemoryPersistenceModule } from "../../shared/infrastructure/persistence/memory/memory-persistence.module";
import { LOAN_BOOK_PORT_QUERY } from "./application/ports/loan-book.port-query";
import { LOAN_PORT_MUTATION } from "./application/ports/loan.port-mutation";
import { LOAN_PORT_QUERY } from "./application/ports/loan.port-query";
import { CreateLoanMutation } from "./application/mutations/create-loan.mutation";
import { GetLoanQuery } from "./application/queries/get-loan.query";
import { ListLoansQuery } from "./application/queries/list-loans.query";
import { MemoryLoanBookRepositoryQuery } from "./infrastructure/persistence/repositories/memory-loan-book.repository-query";
import { MemoryLoanRepositoryMutation } from "./infrastructure/persistence/repositories/memory-loan.repository-mutation";
import { MemoryLoanRepositoryQuery } from "./infrastructure/persistence/repositories/memory-loan.repository-query";
import { LoanController } from "./infrastructure/http/loan.controller";

@Module({
  imports: [MemoryPersistenceModule],
  controllers: [LoanController],
  providers: [
    provideHttpReplier(),
    { provide: LOAN_PORT_MUTATION, useClass: MemoryLoanRepositoryMutation },
    { provide: LOAN_PORT_QUERY, useClass: MemoryLoanRepositoryQuery },
    { provide: LOAN_BOOK_PORT_QUERY, useClass: MemoryLoanBookRepositoryQuery },
    CreateLoanMutation,
    GetLoanQuery,
    ListLoansQuery,
  ],
})
export class LoanModule {}
