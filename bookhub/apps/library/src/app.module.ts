import { Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import { PROJECT } from "@packages/identity";
import { selectPersistence } from "@packages/bootstrap";
import { MEMORY_PERSISTENCE } from "@packages/persistence-memory";
import { PGLITE_PERSISTENCE } from "@packages/persistence-pglite";
import { POSTGRES_PERSISTENCE } from "@packages/persistence-postgres";
import { HttpTransportModule } from "@packages/transport-http";
import { AppConfigModule } from "./bootstrap/config/app.config-module";
import type { AppConfig, PersistenceConfig } from "./bootstrap/config/env.config-schema";
import { PERSISTENCE_MIGRATIONS_ROOT } from "./bootstrap/config/persistence.constant-tuning";
import { AppScheduleModule } from "./bootstrap/schedule/schedule.module-schedule";
import { BOOK_API } from "./modules/book/api/book.api";
import type { BookApi } from "./modules/book/api/book.api";
import { BookModule } from "./modules/book/book.module";
import { LOAN_BOOK_QUERIES } from "./modules/loan/application/ports/loan-book.queries";
import type { LoanBookQueries } from "./modules/loan/application/ports/loan-book.queries";
import { LoanModule } from "./modules/loan/loan.module";

interface PersistenceCommon {
  readonly errorDomain: string;
  readonly migrationsRoot: string;
}

const selectedPersistence = selectPersistence<PersistenceCommon, DynamicModule>([MEMORY_PERSISTENCE, PGLITE_PERSISTENCE, POSTGRES_PERSISTENCE], {
  errorDomain: PROJECT.name,
  migrationsRoot: PERSISTENCE_MIGRATIONS_ROOT,
});

export function persistenceModule(config: PersistenceConfig): DynamicModule {
  return selectedPersistence(config).module;
}

@Module({})
export class AppModule {
  static register(config: AppConfig): DynamicModule {
    const book = BookModule.register({ source: config });
    return {
      module: AppModule,
      imports: [
        AppConfigModule.register(config),
        HttpTransportModule.register({ errorDomain: PROJECT.name, errorTypeBase: PROJECT.errorTypeBase }),
        persistenceModule(config),
        book,
        LoanModule.register({
          source: config,
          imports: [book],
          providers: [
            { provide: LOAN_BOOK_QUERIES, useFactory: (bookApi: BookApi): LoanBookQueries => bookApi, inject: [BOOK_API] },
          ],
        }),
        AppScheduleModule,
      ],
    };
  }
}
