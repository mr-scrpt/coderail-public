import { Module } from "@nestjs/common";
import type { DynamicModule, Provider, Type } from "@nestjs/common";
import { provideHttpReplier } from "@packages/transport-http";
import { LoanConfigModule } from "./application/config/loan.config-module";
import type { PersistenceKind } from "../../bootstrap/config/env.config-schema";
import { LOAN_REPOSITORY } from "./application/ports/loan.repository";
import type { LoanRepository } from "./application/ports/loan.repository";
import { LOAN_QUERIES } from "./application/ports/loan.queries";
import type { LoanQueries } from "./application/ports/loan.queries";
import { LOAN_EVENT_REPOSITORY } from "./application/ports/loan-event.repository";
import type { LoanEventRepository } from "./application/ports/loan-event.repository";
import { LOAN_EVENT_QUERIES } from "./application/ports/loan-event.queries";
import type { LoanEventQueries } from "./application/ports/loan-event.queries";
import { CreateLoanCommandHandler } from "./application/commands/create-loan.command-handler";
import { ReturnLoanCommandHandler } from "./application/commands/return-loan.command-handler";
import { RenewLoanCommandHandler } from "./application/commands/renew-loan.command-handler";
import { GetLoanQueryHandler } from "./application/queries/get-loan.query-handler";
import { ListLoansQueryHandler } from "./application/queries/list-loans.query-handler";
import { ListLoanEventsQueryHandler } from "./application/queries/list-loan-events.query-handler";
import { MemoryLoanRepository } from "./infrastructure/persistence/repositories/memory-loan.repository";
import { MemoryLoanQueries } from "./infrastructure/persistence/repositories/memory-loan.queries";
import { MemoryLoanEventRepository } from "./infrastructure/persistence/repositories/memory-loan-event.repository";
import { MemoryLoanEventQueries } from "./infrastructure/persistence/repositories/memory-loan-event.queries";
import { PgliteLoanRepository } from "./infrastructure/persistence/repositories/pglite-loan.repository";
import { PgliteLoanQueries } from "./infrastructure/persistence/repositories/pglite-loan.queries";
import { PgliteLoanEventRepository } from "./infrastructure/persistence/repositories/pglite-loan-event.repository";
import { PgliteLoanEventQueries } from "./infrastructure/persistence/repositories/pglite-loan-event.queries";
import { PostgresLoanRepository } from "./infrastructure/persistence/repositories/postgres-loan.repository";
import { PostgresLoanQueries } from "./infrastructure/persistence/repositories/postgres-loan.queries";
import { PostgresLoanEventRepository } from "./infrastructure/persistence/repositories/postgres-loan-event.repository";
import { PostgresLoanEventQueries } from "./infrastructure/persistence/repositories/postgres-loan-event.queries";
import { LoanController } from "./infrastructure/http/loan.controller";

interface LoanPersistence {
  repository: Type<LoanRepository>;
  queries: Type<LoanQueries>;
  eventRepository: Type<LoanEventRepository>;
  eventQueries: Type<LoanEventQueries>;
}

const LOAN_PERSISTENCE = {
  memory: {
    repository: MemoryLoanRepository,
    queries: MemoryLoanQueries,
    eventRepository: MemoryLoanEventRepository,
    eventQueries: MemoryLoanEventQueries,
  },
  pglite: {
    repository: PgliteLoanRepository,
    queries: PgliteLoanQueries,
    eventRepository: PgliteLoanEventRepository,
    eventQueries: PgliteLoanEventQueries,
  },
  postgres: {
    repository: PostgresLoanRepository,
    queries: PostgresLoanQueries,
    eventRepository: PostgresLoanEventRepository,
    eventQueries: PostgresLoanEventQueries,
  },
} satisfies Record<PersistenceKind, LoanPersistence>;

export interface LoanPersistenceSource {
  PERSISTENCE: PersistenceKind;
}

@Module({})
export class LoanModule {
  static register(options: {
    source: LoanPersistenceSource;
    imports: NonNullable<DynamicModule["imports"]>;
    providers: Provider[];
  }): DynamicModule {
    const persistence = LOAN_PERSISTENCE[options.source.PERSISTENCE];
    return {
      module: LoanModule,
      imports: [LoanConfigModule.register(), ...options.imports],
      controllers: [LoanController],
      providers: [
        provideHttpReplier(),
        { provide: LOAN_REPOSITORY, useClass: persistence.repository },
        { provide: LOAN_QUERIES, useClass: persistence.queries },
        { provide: LOAN_EVENT_REPOSITORY, useClass: persistence.eventRepository },
        { provide: LOAN_EVENT_QUERIES, useClass: persistence.eventQueries },
        CreateLoanCommandHandler,
        ReturnLoanCommandHandler,
        RenewLoanCommandHandler,
        GetLoanQueryHandler,
        ListLoansQueryHandler,
        ListLoanEventsQueryHandler,
        ...options.providers,
      ],
    };
  }
}
