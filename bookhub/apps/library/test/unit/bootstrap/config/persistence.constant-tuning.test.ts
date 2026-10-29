import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { PERSISTENCE_MIGRATIONS_ROOT } from "@apps/library/bootstrap/config/persistence.constant-tuning";
import { persistenceSchema } from "@apps/library/bootstrap/config/env.config-schema";

const KINDS_WITHOUT_MIGRATIONS = ["memory"];

it.each(persistenceSchema.options.map((option) => option.shape.PERSISTENCE.value).filter((kind) => !KINDS_WITHOUT_MIGRATIONS.includes(kind)))(
  "migrations of %s lie in the folder named by its kind",
  (kind) => {
    const folder = join(PERSISTENCE_MIGRATIONS_ROOT, kind);

    expect(existsSync(folder)).toBe(true);
    expect(readdirSync(folder).length).toBeGreaterThan(0);
  },
);
