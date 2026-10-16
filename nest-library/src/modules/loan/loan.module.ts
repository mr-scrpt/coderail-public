import { Module } from "@nestjs/common";
import type { DynamicModule, Provider } from "@nestjs/common";
import { provideHttpReplier } from "../../shared/infrastructure/http/http-replier";
import { MemoryPersistenceModule } from "../../shared/infrastructure/persistence/memory/memory-persistence.module";
import { LOAN_PORT_MUTATION } from "./application/ports/loan.port-mutation";
import { LOAN_PORT_QUERY } from "./application/ports/loan.port-query";
import { CreateLoanCommandHandler } from "./application/commands/create-loan.command-handler";
import { GetLoanQueryHandler } from "./application/queries/get-loan.query-handler";
import { ListLoansQueryHandler } from "./application/queries/list-loans.query-handler";
import { MemoryLoanRepositoryMutation } from "./infrastructure/persistence/repositories/memory-loan.repository-mutation";
import { MemoryLoanRepositoryQuery } from "./infrastructure/persistence/repositories/memory-loan.repository-query";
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
        { provide: LOAN_PORT_MUTATION, useClass: MemoryLoanRepositoryMutation },
        { provide: LOAN_PORT_QUERY, useClass: MemoryLoanRepositoryQuery },
        CreateLoanCommandHandler,
        GetLoanQueryHandler,
        ListLoansQueryHandler,
        ...wiring.providers,
      ],
    };
  }
}
