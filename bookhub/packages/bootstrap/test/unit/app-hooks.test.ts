import type { DynamicModule } from "@nestjs/common";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { composeHooks, defineFailure, runApp } from "../../src/index";
import type { AppHooks, AppStep } from "../../src/index";

class FirstError extends Error {}

class SecondError extends Error {}

const WORK_ENV = z.object({ NAME: z.string().min(1) });
const SERVER_ENV = z.object({ HOST: z.string().min(1), PORT: z.coerce.number().int() });
const EMPTY_MODULE: DynamicModule = { module: class EmptyModule {} };

function step(): AppStep {
  return () => undefined;
}

function needsWork(hooks: AppHooks & { readonly work: readonly AppStep[] }): AppHooks {
  return hooks;
}

function needsServer(hooks: AppHooks & { readonly work?: undefined }): AppHooks {
  return hooks;
}

describe("composeHooks", () => {
  it("joins steps and failures in the order of fragments", () => {
    const first = defineFailure(FirstError, () => "first");
    const second = defineFailure(SecondError, () => "second");
    const a = step();
    const b = step();
    const c = step();
    const d = step();
    const e = step();

    const hooks = composeHooks(
      { beforeStart: [a], afterShutdown: [d], onFailure: [first] },
      { beforeStart: [b], beforeShutdown: [c] },
      { afterStart: [e], afterShutdown: [a], onFailure: [second] },
    );

    expect(hooks).toEqual({
      beforeStart: [a, b],
      afterStart: [e],
      beforeShutdown: [c],
      afterShutdown: [d, a],
      onFailure: [first, second],
    });
  });

  it("joins work steps when any fragment gives work", () => {
    const a = step();
    const b = step();
    const c = step();

    const hooks = composeHooks({ beforeStart: [a] }, { work: [b] }, { work: [c] });

    expect(hooks).toEqual({ beforeStart: [a], work: [b, c], onFailure: [] });
  });

  it("leaves out work and empty step lists but always gives failures", () => {
    const hooks = composeHooks({ beforeStart: [] }, {});

    expect(hooks).toEqual({ onFailure: [] });
    expect("work" in hooks).toBe(false);
    expect(composeHooks()).toEqual({ onFailure: [] });
  });

  it("keeps the server and the work sum apart at compile time", () => {
    const server = composeHooks({ beforeStart: [step()] }, { onFailure: [] });
    const work = composeHooks({ beforeStart: [step()] }, { work: [step()] });

    // @ts-expect-error a sum without work has no work steps
    needsWork(server);
    // @ts-expect-error a sum with work cannot run as a server
    needsServer(work);

    expect(needsServer(server)).toBe(server);
    expect(needsWork(work)).toBe(work);
  });

  it("lets runApp take a sum without work only with HOST and PORT in env", () => {
    const serve = (): Promise<void> =>
      // @ts-expect-error server mode needs an env schema with HOST and PORT
      runApp({
        env: WORK_ENV,
        module: () => EMPTY_MODULE,
        shutdownTimeoutMs: 1,
        hooks: composeHooks({ beforeStart: [step()] }),
      });
    const serveWithHost = (): Promise<void> =>
      runApp({
        env: SERVER_ENV,
        module: () => EMPTY_MODULE,
        shutdownTimeoutMs: 1,
        hooks: composeHooks({ beforeStart: [step()] }),
      });
    const migrate = (): Promise<void> =>
      runApp({
        env: WORK_ENV,
        module: () => EMPTY_MODULE,
        shutdownTimeoutMs: 1,
        hooks: composeHooks({ beforeStart: [step()] }, { work: [step()] }),
      });

    expect(serve).toBeTypeOf("function");
    expect(serveWithHost).toBeTypeOf("function");
    expect(migrate).toBeTypeOf("function");
  });
});
