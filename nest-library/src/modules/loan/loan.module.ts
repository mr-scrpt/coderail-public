import { Module } from "@nestjs/common";
import { provideHttpReplier } from "../../shared/infrastructure/http/http-replier";
import { MemoryPersistenceModule } from "../../shared/infrastructure/persistence/memory/memory-persistence.module";
import { BookModule } from "../book/book.module";
import { LOAN_PORT_MUTATION } from "./application/loan.port-mutation";
import { CreateLoanMutation } from "./application/create-loan.mutation";
import { MemoryLoanRepositoryMutation } from "./infrastructure/persistence/memory-loan.repository-mutation";
import { LoanController } from "./infrastructure/http/loan.controller";

@Module({
  imports: [BookModule, MemoryPersistenceModule],
  controllers: [LoanController],
  providers: [
    provideHttpReplier(),
    { provide: LOAN_PORT_MUTATION, useClass: MemoryLoanRepositoryMutation },
    CreateLoanMutation,
  ],
})
export class LoanModule {}
