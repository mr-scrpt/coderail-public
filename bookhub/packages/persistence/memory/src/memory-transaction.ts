import { AsyncLocalStorage } from "node:async_hooks";
import { Inject, Injectable } from "@nestjs/common";
import type { AppResult, Transaction } from "@packages/core";
import { MEMORY_STORE } from "./memory-store";
import type { MemoryStore } from "./memory-store";

interface MemoryFrame {
  readonly kind: "read" | "write";
  open: boolean;
}

// A read goes through the same queue as a write: this way it does not see an uncommitted write of a neighboring block.
@Injectable()
export class MemoryTransaction implements Transaction {
  private readonly scope = new AsyncLocalStorage<MemoryFrame>();
  private tail: Promise<void> = Promise.resolve();

  constructor(@Inject(MEMORY_STORE) private readonly memoryStore: MemoryStore) {}

  read<T>(work: () => AppResult<T>): AppResult<T> {
    if (this.openFrame() !== undefined) {
      return work();
    }
    return this.enqueue("read", work);
  }

  write<T>(work: () => AppResult<T>): AppResult<T> {
    const frame = this.openFrame();
    if (frame?.kind === "read") {
      throw new Error("write inside read transaction");
    }
    if (frame !== undefined) {
      return work();
    }
    return this.enqueue("write", () => this.attempt(work));
  }

  writing(): boolean {
    return this.openFrame()?.kind === "write";
  }

  private openFrame(): MemoryFrame | undefined {
    const frame = this.scope.getStore();
    return frame?.open === true ? frame : undefined;
  }

  private enqueue<T>(kind: MemoryFrame["kind"], work: () => AppResult<T>): AppResult<T> {
    const previous = this.tail;
    let release: () => void = () => undefined;
    this.tail = new Promise<void>((resolve) => {
      release = resolve;
    });
    return previous.then(() => {
      const frame: MemoryFrame = { kind, open: true };
      return this.scope.run(frame, async () => {
        try {
          return await work();
        } finally {
          frame.open = false;
          release();
        }
      });
    });
  }

  private async attempt<T>(work: () => AppResult<T>): AppResult<T> {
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
    }
  }
}
