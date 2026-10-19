import { AsyncLocalStorage } from "node:async_hooks";
import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../kernel/app-result";
import type { Transaction } from "../../../kernel/transaction";
import { MEMORY_STORE } from "./memory-store";
import type { MemoryStore } from "./memory-store";

@Injectable()
export class MemoryTransaction implements Transaction {
  private readonly scope = new AsyncLocalStorage<true>();
  private tail: Promise<void> = Promise.resolve();

  constructor(@Inject(MEMORY_STORE) private readonly memoryStore: MemoryStore) {}

  run<T>(work: () => AppResult<T>): AppResult<T> {
    if (this.scope.getStore() === true) {
      return work();
    }
    const previous = this.tail;
    let release: () => void = () => undefined;
    this.tail = new Promise<void>((resolve) => {
      release = resolve;
    });
    return previous.then(() => this.scope.run(true, () => this.attempt(work, release)));
  }

  private async attempt<T>(work: () => AppResult<T>, release: () => void): AppResult<T> {
    const saved = this.memoryStore.snapshot();
    let settled = false;
    try {
      const result = await work();
      if (!result.ok) {
        this.memoryStore.restore(saved);
      }
      settled = true;
      return result;
    } finally {
      if (!settled) {
        this.memoryStore.restore(saved);
      }
      release();
    }
  }
}
