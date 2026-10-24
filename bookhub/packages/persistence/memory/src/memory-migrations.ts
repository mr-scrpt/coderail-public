import { Injectable } from "@nestjs/common";
import type { Migrations } from "@packages/core";

// Memory has no schema, so it has no migrations either.
@Injectable()
export class MemoryMigrations implements Migrations {
  async pending(): Promise<readonly string[]> {
    return [];
  }

  async apply(): Promise<readonly string[]> {
    return [];
  }
}
