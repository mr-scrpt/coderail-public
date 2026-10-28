import { expect, it } from "vitest";
import { PendingMigrationsError } from "@apps/library/bootstrap/migrations/pending-migrations.error-migrations";

it("pending migrations error names the migrations to apply", async () => {
  const error = new PendingMigrationsError(["20261024000000_init", "20261025000000_next"]);

  expect(error.name).toBe("PendingMigrationsError");
  expect(error.names).toEqual(["20261024000000_init", "20261025000000_next"]);
  await expect(error.message).toMatchFileSnapshot("./__snapshots__/pending-migrations.error-migrations/pending-migrations.txt");
});
