import { Module } from "@nestjs/common";
import { provideHttpReplier } from "../../shared/infrastructure/http/http-replier";
import { MemoryPersistenceModule } from "../../shared/infrastructure/persistence/memory/memory-persistence.module";
import { LOAN_BOOK_PORT_QUERY } from "./application/loan-book.port-query";
import { LOAN_PORT_MUTATION } from "./application/loan.port-mutation";
import { CreateLoanMutation } from "./application/create-loan.mutation";
import { MemoryLoanBookRepositoryQuery } from "./infrastructure/persistence/memory-loan-book.repository-query";
import { MemoryLoanRepositoryMutation } from "./infrastructure/persistence/memory-loan.repository-mutation";
import { LoanController } from "./infrastructure/http/loan.controller";

@Module({
  imports: [MemoryPersistenceModule],
  controllers: [LoanController],
  providers: [
    provideHttpReplier(),
    { provide: LOAN_PORT_MUTATION, useClass: MemoryLoanRepositoryMutation },
    { provide: LOAN_BOOK_PORT_QUERY, useClass: MemoryLoanBookRepositoryQuery },
    CreateLoanMutation,
  ],
})
export class LoanModule {}
