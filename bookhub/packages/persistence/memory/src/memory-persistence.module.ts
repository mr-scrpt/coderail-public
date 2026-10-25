import { Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import { MIGRATIONS, OPERATION_KEYS, TRANSACTION } from "@packages/core";
import { MemoryMigrations } from "./memory-migrations";
import { MemoryOperationKeys } from "./memory-operation-keys";
import { MEMORY_PERSISTENCE_OPTIONS, MEMORY_STORE, MemoryStore } from "./memory-store";
import type { MemoryPersistenceOptions } from "./memory-store";
import { MemoryTransaction } from "./memory-transaction";

@Module({})
export class MemoryPersistenceModule {
  static register(options: MemoryPersistenceOptions): DynamicModule {
    return {
      module: MemoryPersistenceModule,
      global: true,
      providers: [
        { provide: MEMORY_PERSISTENCE_OPTIONS, useValue: options },
        { provide: MEMORY_STORE, useClass: MemoryStore },
        { provide: TRANSACTION, useClass: MemoryTransaction },
        { provide: MIGRATIONS, useClass: MemoryMigrations },
        { provide: OPERATION_KEYS, useClass: MemoryOperationKeys },
      ],
      exports: [MEMORY_STORE, TRANSACTION, MIGRATIONS, OPERATION_KEYS],
    };
  }
}
