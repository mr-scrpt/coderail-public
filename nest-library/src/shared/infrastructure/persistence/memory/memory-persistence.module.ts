import { Module } from "@nestjs/common";
import { MEMORY_STORE, MemoryStore } from "./memory-store";

@Module({
  providers: [{ provide: MEMORY_STORE, useClass: MemoryStore }],
  exports: [MEMORY_STORE],
})
export class MemoryPersistenceModule {}
