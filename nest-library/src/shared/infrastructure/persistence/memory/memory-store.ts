import { Injectable } from "@nestjs/common";

export const MEMORY_STORE = Symbol("MemoryStore");

@Injectable()
export class MemoryStore {
  private readonly tables = new Map<string, Map<string, unknown>>();

  table<R>(name: string): Map<string, R> {
    const existing = this.tables.get(name);
    if (existing !== undefined) {
      return existing as Map<string, R>;
    }
    const created = new Map<string, R>();
    this.tables.set(name, created as Map<string, unknown>);
    return created;
  }
}
