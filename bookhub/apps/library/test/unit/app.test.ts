import { expect, it } from "vitest";
import { formatPendingMigrations } from "@apps/library/app";

it("app text of pending migrations", async () => {
  await expect(formatPendingMigrations(["20261024000000_init", "20261025000000_next"])).toMatchFileSnapshot(
    "./__snapshots__/app/pending-migrations.txt",
  );
});
