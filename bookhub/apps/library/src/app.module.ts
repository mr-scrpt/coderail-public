import { Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import { PROJECT } from "@packages/identity";
import { MemoryPersistenceModule } from "@packages/persistence-memory";
import { PglitePersistenceModule } from "@packages/persistence-pglite";
import { PostgresPersistenceModule } from "@packages/persistence-postgres";
import { HttpTransportModule } from "@packages/transport-http";
import { AppConfigModule } from "./bootstrap/config/app.config-module";
import type { AppConfig, PersistenceConfig, PersistenceKind } from "./bootstrap/config/env.config-schema";
import { PERSISTENCE_MIGRATIONS } from "./bootstrap/config/persistence.constant-tuning";
import { AppScheduleModule } from "./bootstrap/schedule/schedule.module-schedule";
import { BOOK_API } from "./modules/book/api/book.api";
import type { BookApi } from "./modules/book/api/book.api";
import { BookModule } from "./modules/book/book.module";
import { LOAN_BOOK_QUERIES } from "./modules/loan/application/ports/loan-book.queries";
import type { LoanBookQueries } from "./modules/loan/application/ports/loan-book.queries";
import { LoanModule } from "./modules/loan/loan.module";

type PersistenceModules = {
  [K in PersistenceKind]: (config: Extract<PersistenceConfig, { PERSISTENCE: K }>) => DynamicModule;
};

const PERSISTENCE_MODULES: PersistenceModules = {
  memory: (_env) => MemoryPersistenceModule.register({ errorDomain: PROJECT.name }),
  pglite: (config) =>
    PglitePersistenceModule.register({
      errorDomain: PROJECT.name,
      dataDir: config.PGLITE_DATA_DIR,
      migrationsFolder: PERSISTENCE_MIGRATIONS.pglite,
    }),
  postgres: (config) =>
    PostgresPersistenceModule.register({
      errorDomain: PROJECT.name,
      databaseUrl: config.DATABASE_URL,
      migrationsFolder: PERSISTENCE_MIGRATIONS.postgres,
    }),
};

function persistenceModuleOf<K extends PersistenceKind>(config: Extract<PersistenceConfig, { PERSISTENCE: K }>): DynamicModule {
  const register: PersistenceModules[K] = PERSISTENCE_MODULES[config.PERSISTENCE];
  return register(config);
}

export function persistenceModule(config: PersistenceConfig): DynamicModule {
  return persistenceModuleOf(config);
}

@Module({})
export class AppModule {
  static register(config: AppConfig): DynamicModule {
    const book = BookModule.register({ persistence: config.PERSISTENCE });
    return {
      module: AppModule,
      imports: [
        AppConfigModule.register(config),
        HttpTransportModule.register({ errorDomain: PROJECT.name, errorTypeBase: PROJECT.errorTypeBase }),
        persistenceModule(config),
        book,
        LoanModule.register({
          persistence: config.PERSISTENCE,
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
