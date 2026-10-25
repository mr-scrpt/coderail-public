import { Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import { PROJECT } from "@packages/identity";
import { MemoryPersistenceModule } from "@packages/persistence-memory";
import { PglitePersistenceModule } from "@packages/persistence-pglite";
import { PostgresPersistenceModule } from "@packages/persistence-postgres";
import { HttpTransportModule } from "@packages/transport-http";
import { AppConfigModule } from "./bootstrap/config/app-config.module-config";
import { formatDataDirLockLost } from "./bootstrap/config/env.schema-config";
import type { Env, PersistenceEnv, PersistenceKind } from "./bootstrap/config/env.schema-config";
import { PERSISTENCE_MIGRATIONS } from "./bootstrap/config/persistence.constant-tuning";
import { AppScheduleModule } from "./bootstrap/schedule/schedule.module-schedule";
import { BOOK_API } from "./modules/book/api/book.api";
import type { BookApi } from "./modules/book/api/book.api";
import { BookModule } from "./modules/book/book.module";
import { LOAN_BOOK_QUERIES } from "./modules/loan/application/ports/loan-book.queries";
import type { LoanBookQueries } from "./modules/loan/application/ports/loan-book.queries";
import { LoanModule } from "./modules/loan/loan.module";

type PersistenceModules = {
  [K in PersistenceKind]: (env: Extract<PersistenceEnv, { PERSISTENCE: K }>) => DynamicModule;
};

const PERSISTENCE_MODULES: PersistenceModules = {
  memory: (_env) => MemoryPersistenceModule.register({ errorDomain: PROJECT.name }),
  pglite: (env) =>
    PglitePersistenceModule.register({
      errorDomain: PROJECT.name,
      dataDir: env.PGLITE_DATA_DIR,
      migrationsFolder: PERSISTENCE_MIGRATIONS.pglite,
      onLockLost: (dataDir) => {
        console.error(formatDataDirLockLost(dataDir));
        process.exit(1);
      },
    }),
  postgres: (env) =>
    PostgresPersistenceModule.register({
      errorDomain: PROJECT.name,
      databaseUrl: env.DATABASE_URL,
      migrationsFolder: PERSISTENCE_MIGRATIONS.postgres,
    }),
};

// The generic K ties a map row to its environment variant: over the union of variants the call does not resolve (TS #30581).
function persistenceModuleOf<K extends PersistenceKind>(env: Extract<PersistenceEnv, { PERSISTENCE: K }>): DynamicModule {
  const register: PersistenceModules[K] = PERSISTENCE_MODULES[env.PERSISTENCE];
  return register(env);
}

export function persistenceModule(env: PersistenceEnv): DynamicModule {
  return persistenceModuleOf(env);
}

@Module({})
export class AppModule {
  static register(env: Env): DynamicModule {
    const book = BookModule.register({ persistence: env.PERSISTENCE });
    return {
      module: AppModule,
      imports: [
        AppConfigModule.register(env),
        HttpTransportModule.register({ errorDomain: PROJECT.name, errorTypeBase: PROJECT.errorTypeBase }),
        persistenceModule(env),
        book,
        LoanModule.register({
          persistence: env.PERSISTENCE,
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
