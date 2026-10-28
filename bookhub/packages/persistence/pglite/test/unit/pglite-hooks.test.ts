import { expect, it } from "vitest";
import { failureText } from "@packages/bootstrap";
import { PGLITE_HOOKS, PgliteDataDirInUseError, PgliteLockLostError } from "../../src/index";

it.each([
  ["data directory in use", new PgliteDataDirInUseError("./.data/pglite"), "data-dir-in-use.txt"],
  ["data directory lock lost", new PgliteLockLostError("./.data/pglite"), "data-dir-lock-lost.txt"],
])("pglite hooks give the text of %s", async (_name, error, snapshot) => {
  await expect(failureText(PGLITE_HOOKS.onFailure, error)).toMatchFileSnapshot(`./__snapshots__/pglite-hooks/${snapshot}`);
});

it("pglite hooks leave other errors to the next fragment", () => {
  expect(failureText(PGLITE_HOOKS.onFailure, new Error("./.data/pglite"))).toBeUndefined();
});
