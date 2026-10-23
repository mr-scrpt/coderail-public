import "reflect-metadata";
import { expect, it } from "vitest";
import { AppErrors } from "@packages/core";
import { MemoryStore } from "../../src/index";
import type { MemoryConstraints, MemoryGuard, MemoryPersistenceOptions, MemoryTable } from "../../src/index";

const MACHINERY_DOMAIN = "machinery";
const MACHINERY_OPTIONS: MemoryPersistenceOptions = { errorDomain: MACHINERY_DOMAIN };
const ROWS_TABLE = "rows";

interface Row {
  id: string;
  group: string;
  state: "OPEN" | "CLOSED";
}

const ROW_CONSTRAINTS = {
  rows_pkey: {
    key: (row) => row.id,
    violation: (row) =>
      AppErrors.alreadyExists(`row ${row.id} already exists`, { reason: "ROW_ALREADY_EXISTS", domain: MACHINERY_DOMAIN }),
  },
  rows_one_open_per_group: {
    key: (row) => (row.state === "OPEN" ? row.group : null),
    violation: (row) =>
      AppErrors.failedPrecondition(`group ${row.group} already has an open row`, {
        reason: "GROUP_ALREADY_OPEN",
        domain: MACHINERY_DOMAIN,
      }),
  },
} as const satisfies MemoryConstraints<Row>;

const OPEN_GUARD: MemoryGuard<Row> = {
  when: (row) => row.state === "OPEN",
  otherwise: (row) =>
    AppErrors.failedPrecondition(`row ${row.id} is not open`, { reason: "ROW_NOT_OPEN", domain: MACHINERY_DOMAIN }),
};

function row(id: string, group: string, state: Row["state"]): Row {
  return { id, group, state };
}

function rowsOf(store: MemoryStore): MemoryTable<Row> {
  return store.table<Row>(ROWS_TABLE, ROW_CONSTRAINTS);
}

it("table insert ok", () => {
  const inserting = rowsOf(new MemoryStore(MACHINERY_OPTIONS));
  const inserted = inserting.insert(row("r1", "g1", "OPEN"));

  expect(inserted.ok).toBe(true);
  expect(inserting.get("r1")?.group).toBe("g1");
  expect(inserting.values()).toHaveLength(1);
});

it("table insert same key refused", () => {
  const repeating = rowsOf(new MemoryStore(MACHINERY_OPTIONS));
  repeating.insert(row("r1", "g1", "OPEN"));
  const repeated = repeating.insert(row("r1", "g2", "CLOSED"));

  expect(repeated).toMatchObject({ ok: false, error: { reason: "ROW_ALREADY_EXISTS" } });
  expect(repeating.get("r1")?.group).toBe("g1");
  expect(repeating.values()).toHaveLength(1);
});

it("table partial key refuses only matching rows", () => {
  const partial = rowsOf(new MemoryStore(MACHINERY_OPTIONS));
  const open = partial.insert(row("r1", "g1", "OPEN"));
  const closed = partial.insert(row("r2", "g1", "CLOSED"));
  const secondOpen = partial.insert(row("r3", "g1", "OPEN"));
  const otherGroup = partial.insert(row("r4", "g2", "OPEN"));

  expect(open.ok).toBe(true);
  expect(closed.ok).toBe(true);
  expect(secondOpen).toMatchObject({ ok: false, error: { reason: "GROUP_ALREADY_OPEN" } });
  expect(otherGroup.ok).toBe(true);
  expect(partial.get("r3")).toBeUndefined();
  expect(partial.values()).toHaveLength(3);
});

it("table update writes a new record", () => {
  const updating = rowsOf(new MemoryStore(MACHINERY_OPTIONS));
  updating.insert(row("r1", "g1", "OPEN"));
  const before = updating.get("r1");
  const updated = updating.update("r1", { state: "CLOSED" }, OPEN_GUARD);
  const after = updating.get("r1");

  expect(updated.ok).toBe(true);
  expect(before).toBeDefined();
  expect(after).toBeDefined();
  expect(after).not.toBe(before);
  expect(before?.state).toBe("OPEN");
  expect(after?.state).toBe("CLOSED");
});

it("table update refused by guard", () => {
  const guarded = rowsOf(new MemoryStore(MACHINERY_OPTIONS));
  guarded.insert(row("r1", "g1", "CLOSED"));
  const refused = guarded.update("r1", { group: "g2" }, OPEN_GUARD);

  expect(refused).toMatchObject({ ok: false, error: { reason: "ROW_NOT_OPEN" } });
  expect(guarded.get("r1")?.group).toBe("g1");
});

it("table update checks constraints without itself", () => {
  const constrained = rowsOf(new MemoryStore(MACHINERY_OPTIONS));
  constrained.insert(row("r1", "g1", "OPEN"));
  constrained.insert(row("r2", "g2", "OPEN"));
  const itself = constrained.update("r1", { group: "g1" }, OPEN_GUARD);
  const clash = constrained.update("r2", { group: "g1" }, OPEN_GUARD);

  expect(itself.ok).toBe(true);
  expect(clash).toMatchObject({ ok: false, error: { reason: "GROUP_ALREADY_OPEN" } });
  expect(constrained.get("r2")?.group).toBe("g2");
});

it("table update of a missing row is internal", () => {
  const missing = rowsOf(new MemoryStore(MACHINERY_OPTIONS)).update("r9", { state: "CLOSED" }, OPEN_GUARD);

  expect(missing).toMatchObject({ ok: false, error: { code: "INTERNAL", reason: "INTERNAL_ERROR" } });
});
