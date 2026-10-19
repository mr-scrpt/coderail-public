import { Module } from "@nestjs/common";
import { TRANSACTION } from "../../../kernel/transaction";
import { MEMORY_STORE, MemoryStore } from "./memory-store";
import { MemoryTransaction } from "./memory-transaction";

@Module({
  providers: [
    { provide: MEMORY_STORE, useClass: MemoryStore },
    { provide: TRANSACTION, useClass: MemoryTransaction },
  ],
  exports: [MEMORY_STORE, TRANSACTION],
})
export class MemoryPersistenceModule {}
