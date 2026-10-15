import { Module } from "@nestjs/common";
import type { DynamicModule, Provider } from "@nestjs/common";
import { provideHttpReplier } from "../../shared/infrastructure/http/http-replier";
import { MemoryPersistenceModule } from "../../shared/infrastructure/persistence/memory/memory-persistence.module";
import { LOAN_PORT_MUTATION } from "./application/ports/loan.port-mutation";
import { LOAN_PORT_QUERY } from "./application/ports/loan.port-query";
import { CreateLoanMutation } from "./application/mutations/create-loan.mutation";
import { GetLoanQuery } from "./application/queries/get-loan.query";
import { ListLoansQuery } from "./application/queries/list-loans.query";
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
        CreateLoanMutation,
        GetLoanQuery,
        ListLoansQuery,
        ...wiring.providers,
      ],
    };
  }
}
