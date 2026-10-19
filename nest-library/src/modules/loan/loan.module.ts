import { Module } from "@nestjs/common";
import type { DynamicModule, Provider } from "@nestjs/common";
import { provideHttpReplier } from "../../shared/infrastructure/http/http-replier";
import { MemoryPersistenceModule } from "../../shared/infrastructure/persistence/memory/memory-persistence.module";
import { LOAN_REPOSITORY } from "./application/ports/loan.repository";
import { LOAN_QUERIES } from "./application/ports/loan.queries";
import { LOAN_EVENT_REPOSITORY } from "./application/ports/loan-event.repository";
import { CreateLoanCommandHandler } from "./application/commands/create-loan.command-handler";
import { ReturnLoanCommandHandler } from "./application/commands/return-loan.command-handler";
import { GetLoanQueryHandler } from "./application/queries/get-loan.query-handler";
import { ListLoansQueryHandler } from "./application/queries/list-loans.query-handler";
import { MemoryLoanRepository } from "./infrastructure/persistence/repositories/memory-loan.repository";
import { MemoryLoanQueries } from "./infrastructure/persistence/repositories/memory-loan.queries";
import { MemoryLoanEventRepository } from "./infrastructure/persistence/repositories/memory-loan-event.repository";
import { LoanController } from "./infrastructure/http/loan.controller";

@Module({})
export class LoanModule {
  static register(wiring: { imports: NonNullable<DynamicModule["imports"]>; providers: Provider[] }): DynamicModule {
    return {
      module: LoanModule,
      imports: [MemoryPersistenceModule, ...wiring.imports],
      controllers: [LoanController],
      providers: [
        provideHttpReplier(),
        { provide: LOAN_REPOSITORY, useClass: MemoryLoanRepository },
        { provide: LOAN_QUERIES, useClass: MemoryLoanQueries },
        { provide: LOAN_EVENT_REPOSITORY, useClass: MemoryLoanEventRepository },
        CreateLoanCommandHandler,
        ReturnLoanCommandHandler,
        GetLoanQueryHandler,
        ListLoansQueryHandler,
        ...wiring.providers,
      ],
    };
  }
}
