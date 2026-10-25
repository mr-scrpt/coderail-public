import { Inject, Module } from "@nestjs/common";
import type { DynamicModule, OnApplicationShutdown } from "@nestjs/common";
import { MIGRATIONS, OPERATION_KEYS, TRANSACTION } from "@packages/core";
import { PGLITE_DB, PGLITE_PERSISTENCE_OPTIONS, PgliteDb } from "./pglite-db";
import type { PglitePersistenceOptions } from "./pglite-db";
import { PgliteMigrations } from "./pglite-migrations";
import { PgliteOperationKeys } from "./pglite-operation-keys";
import { PgliteTransaction } from "./pglite-transaction";

// The database is closed and the folder is released on app.close(), after the onModuleDestroy hooks of the other modules.
@Module({})
export class PglitePersistenceModule implements OnApplicationShutdown {
  constructor(@Inject(PGLITE_DB) private readonly db: PgliteDb) {}

  static register(options: PglitePersistenceOptions): DynamicModule {
    return {
      module: PglitePersistenceModule,
      global: true,
      providers: [
        { provide: PGLITE_PERSISTENCE_OPTIONS, useValue: options },
        { provide: PGLITE_DB, useFactory: () => PgliteDb.open(options) },
        { provide: TRANSACTION, useClass: PgliteTransaction },
        { provide: MIGRATIONS, useClass: PgliteMigrations },
        { provide: OPERATION_KEYS, useClass: PgliteOperationKeys },
      ],
      exports: [PGLITE_DB, TRANSACTION, MIGRATIONS, OPERATION_KEYS],
    };
  }

  async onApplicationShutdown(): Promise<void> {
    await this.db.close();
  }
}
