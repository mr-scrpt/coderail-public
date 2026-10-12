import { Module } from "@nestjs/common";
import { BookModule } from "../book/book.module";
import { LOAN_PORT_MUTATION } from "./application/loan.port-mutation";
import { CreateLoanMutation } from "./application/create-loan.mutation";
import { MEMORY_LOAN_TABLE } from "./infrastructure/persistence/memory-loan-table.constant-token";
import { MemoryLoanRepositoryMutation } from "./infrastructure/persistence/memory-loan.repository-mutation";
import { LoanController } from "./infrastructure/http/loan.controller";

@Module({
  imports: [BookModule],
  controllers: [LoanController],
  providers: [
    { provide: MEMORY_LOAN_TABLE, useFactory: () => new Map() },
    { provide: LOAN_PORT_MUTATION, useClass: MemoryLoanRepositoryMutation },
    CreateLoanMutation,
  ],
})
export class LoanModule {}
