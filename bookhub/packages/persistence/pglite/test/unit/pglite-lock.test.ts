import "reflect-metadata";
import { access, mkdir, mkdtemp, rm, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, expect, it } from "vitest";
import { acquireDataDirLock, loseDataDirLock, PGLITE_LOCK, PgliteDataDirInUseError, PgliteDb, PgliteLockLostError } from "../../src/index";
import type { PglitePersistenceOptions } from "../../src/index";

const SHORT_LOCK = { staleMs: 2_000, updateMs: 1_000 } as const;
const LOST_WAIT_MS = 3_000;
const STALE_AGE_S = 60;

const folders: string[] = [];
const releases: (() => Promise<void>)[] = [];
const opened: PgliteDb[] = [];

afterEach(async () => {
  await Promise.all(opened.splice(0).map((db) => db.close()));
  await Promise.all(releases.splice(0).map((release) => release().catch(() => undefined)));
  await Promise.all(folders.splice(0).map((folder) => rm(folder, { recursive: true, force: true })));
});

async function dataDirIn(): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "pglite-lock-"));
  folders.push(folder);
  return join(folder, "data");
}

async function held(dataDir: string, onLost: (error: Error) => void = () => undefined): Promise<void> {
  releases.push(await acquireDataDirLock(dataDir, { ...PGLITE_LOCK, onLost }));
}

function optionsFor(dataDir: string): PglitePersistenceOptions {
  return { errorDomain: "machinery", dataDir, migrationsFolder: "unused" };
}

async function exists(path: string): Promise<boolean> {
  return access(path).then(
    () => true,
    () => false,
  );
}

function pause(ms: number): Promise<void> {
  return new Promise((done) => setTimeout(done, ms));
}

it("lock refuses a second holder of the data directory", async () => {
  const busyDir = await dataDirIn();
  await held(busyDir);
  const second = acquireDataDirLock(busyDir, { ...PGLITE_LOCK, onLost: () => undefined });

  await expect(second).rejects.toBeInstanceOf(PgliteDataDirInUseError);
  await expect(second).rejects.toMatchObject({ dataDir: busyDir });
});

it("lock takes over a stale lock directory", async () => {
  const staleDir = await dataDirIn();
  const staleLock = `${staleDir}.lock`;
  await mkdir(staleLock);
  const past = Date.now() / 1000 - STALE_AGE_S;
  await utimes(staleLock, past, past);
  await held(staleDir);

  expect(await exists(staleLock)).toBe(true);
});

it("lock reports a lost lock to onLost", { timeout: 10_000 }, async () => {
  const lostDir = await dataDirIn();
  const losses: Error[] = [];
  releases.push(await acquireDataDirLock(lostDir, { ...SHORT_LOCK, onLost: (error) => losses.push(error) }));
  await rm(`${lostDir}.lock`, { recursive: true });
  await pause(LOST_WAIT_MS);

  expect(losses).toHaveLength(1);
  expect(losses[0]).toMatchObject({ code: "ECOMPROMISED" });
});

it("lost lock turns into PgliteLockLostError of the data directory", () => {
  expect(() => loseDataDirLock("./.data/pglite")).toThrow(PgliteLockLostError);
  expect(() => loseDataDirLock("./.data/pglite")).toThrow(expect.objectContaining({ name: "PgliteLockLostError", dataDir: "./.data/pglite" }));
});

it("db open on memory:// takes no lock", async () => {
  const first = await PgliteDb.open(optionsFor("memory://"));
  opened.push(first);
  const second = await PgliteDb.open(optionsFor("memory://"));
  opened.push(second);

  expect(await exists(`${resolve("memory://")}.lock`)).toBe(false);
});

it("db open on a directory holds the lock until close", { timeout: 20_000 }, async () => {
  const folderDir = await dataDirIn();
  const first = await PgliteDb.open(optionsFor(folderDir));
  opened.push(first);

  await expect(PgliteDb.open(optionsFor(folderDir))).rejects.toBeInstanceOf(PgliteDataDirInUseError);
  await first.close();
  await first.close();
  expect(await exists(`${folderDir}.lock`)).toBe(false);
  const again = await PgliteDb.open(optionsFor(folderDir));
  opened.push(again);
  expect(await exists(`${folderDir}.lock`)).toBe(true);
});

it("db open releases the lock when the base fails to open", { timeout: 20_000 }, async () => {
  const fileDir = await dataDirIn();
  await writeFile(fileDir, "not a directory");

  await expect(PgliteDb.open(optionsFor(fileDir))).rejects.toThrow();
  expect(await exists(`${fileDir}.lock`)).toBe(false);
});
