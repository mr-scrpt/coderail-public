import { Inject, Module } from "@nestjs/common";
import type { DynamicModule, OnApplicationShutdown } from "@nestjs/common";
import { MIGRATIONS, TRANSACTION } from "@packages/core";
import { POSTGRES_DB, POSTGRES_PERSISTENCE_OPTIONS, PostgresDb } from "./postgres-db";
import type { PostgresPersistenceOptions } from "./postgres-db";
import { PostgresMigrations } from "./postgres-migrations";
import { PostgresTransaction } from "./postgres-transaction";

// The pool is closed on app.close(), after the onModuleDestroy hooks of the other modules.
@Module({})
export class PostgresPersistenceModule implements OnApplicationShutdown {
  constructor(@Inject(POSTGRES_DB) private readonly db: PostgresDb) {}

  static register(options: PostgresPersistenceOptions): DynamicModule {
    return {
      module: PostgresPersistenceModule,
      global: true,
      providers: [
        { provide: POSTGRES_PERSISTENCE_OPTIONS, useValue: options },
        { provide: POSTGRES_DB, useFactory: () => PostgresDb.open(options) },
        { provide: TRANSACTION, useClass: PostgresTransaction },
        { provide: MIGRATIONS, useClass: PostgresMigrations },
      ],
      exports: [POSTGRES_DB, TRANSACTION, MIGRATIONS],
    };
  }

  async onApplicationShutdown(): Promise<void> {
    await this.db.close();
  }
}
