import { AsyncLocalStorage } from "node:async_hooks";
import { Inject, Injectable } from "@nestjs/common";
import type { AppResult } from "../../../kernel/app-result";
import type { Transaction } from "../../../kernel/transaction";
import { MEMORY_STORE } from "./memory-store";
import type { MemoryStore } from "./memory-store";

@Injectable()
export class MemoryTransaction implements Transaction {
  private readonly scope = new AsyncLocalStorage<{ open: boolean }>();
  private tail: Promise<void> = Promise.resolve();

  constructor(@Inject(MEMORY_STORE) private readonly memoryStore: MemoryStore) {}

  run<T>(work: () => AppResult<T>): AppResult<T> {
    if (this.scope.getStore()?.open === true) {
      return work();
    }
    const previous = this.tail;
    let release: () => void = () => undefined;
    this.tail = new Promise<void>((resolve) => {
      release = resolve;
    });
    return previous.then(() => {
      const frame = { open: true };
      return this.scope.run(frame, () => this.attempt(work, release, frame));
    });
  }

  private async attempt<T>(work: () => AppResult<T>, release: () => void, frame: { open: boolean }): AppResult<T> {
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
      frame.open = false;
      release();
    }
  }
}
