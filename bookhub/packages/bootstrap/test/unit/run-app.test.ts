import "reflect-metadata";
import { Module } from "@nestjs/common";
import type { DynamicModule, INestApplicationContext, OnModuleDestroy } from "@nestjs/common";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { composeHooks, defineFailure, InvalidEnvError, runAppIn } from "../../src/index";
import type { AppStep, ProcessSignal, RunProcess } from "../../src/index";

const SERVER_ENV = z.object({ HOST: z.string().min(1), PORT: z.coerce.number().int() });
const WORK_ENV = z.object({ NAME: z.string().min(1) });
const LOCAL_SERVER = { HOST: "127.0.0.1", PORT: "0" };
const LONG_TIMEOUT_MS = 10_000;

class KnownError extends Error {
  constructor(readonly detail: string) {
    super(detail);
    this.name = "KnownError";
  }
}

class OtherError extends Error {
  constructor(readonly detail: string) {
    super(detail);
    this.name = "OtherError";
  }
}

const KNOWN_FAILURES = [defineFailure(KnownError, (error) => `known ${error.detail}`)];

function invalidEnvError(): InvalidEnvError {
  const parsed = WORK_ENV.safeParse({});
  if (parsed.success) {
    throw new Error("WORK_ENV accepted an empty env");
  }
  return new InvalidEnvError(parsed.error);
}

class FakeProcess implements RunProcess {
  readonly errors: unknown[] = [];
  readonly exits: number[] = [];
  readonly signals: ProcessSignal[] = [];
  readonly exited: Promise<number>;
  private settleExit: (code: number) => void = () => undefined;
  private signalListener: (signal: ProcessSignal) => void = () => undefined;
  private crashListener: (error: unknown) => void = () => undefined;

  constructor(readonly env: Readonly<Record<string, string | undefined>>) {
    this.exited = new Promise((resolve) => {
      this.settleExit = resolve;
    });
  }

  writeError(failure: unknown): void {
    this.errors.push(failure);
  }

  exit(code: number): void {
    this.exits.push(code);
    this.settleExit(code);
  }

  onSignal(signals: readonly ProcessSignal[], listener: (signal: ProcessSignal) => void): void {
    this.signals.push(...signals);
    this.signalListener = listener;
  }

  onCrash(listener: (error: unknown) => void): void {
    this.crashListener = listener;
  }

  signal(signal: ProcessSignal): void {
    this.signalListener(signal);
  }

  crash(error: unknown): void {
    this.crashListener(error);
  }
}

class Gate {
  readonly passed: Promise<void>;
  private release: () => void = () => undefined;

  constructor() {
    this.passed = new Promise((resolve) => {
      this.release = resolve;
    });
  }

  open(): void {
    this.release();
  }
}

const leftovers: INestApplicationContext[] = [];

afterEach(async () => {
  await Promise.all(leftovers.splice(0).map((app) => app.close()));
});

function probeModule(events: string[], closeError?: Error): DynamicModule {
  @Module({})
  class ProbeModule implements OnModuleDestroy {
    onModuleDestroy(): void {
      events.push("close");
      if (closeError !== undefined) {
        throw closeError;
      }
    }
  }
  return { module: ProbeModule };
}

function record(events: string[], name: string): AppStep {
  return () => {
    events.push(name);
  };
}

function waitAt(events: string[], name: string, gate: Gate): AppStep {
  return async () => {
    events.push(name);
    await gate.passed;
    events.push(`${name} done`);
  };
}

function fail(error: Error): AppStep {
  return () => {
    throw error;
  };
}

function keep(): AppStep {
  return (app) => {
    leftovers.push(app);
  };
}

describe("server", () => {
  it.each<ProcessSignal>(["SIGTERM", "SIGINT"])("runs start and shutdown hooks in order and exits 0 on %s", async (signal) => {
    const events: string[] = [];
    const started = new Gate();
    const fake = new FakeProcess(LOCAL_SERVER);

    await runAppIn(
      {
        env: SERVER_ENV,
        module: () => probeModule(events),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: {
          beforeStart: [record(events, "beforeStart 1"), record(events, "beforeStart 2")],
          afterStart: [record(events, "afterStart"), () => started.open()],
          beforeShutdown: [record(events, "beforeShutdown")],
          afterShutdown: [record(events, "afterShutdown")],
        },
      },
      fake,
    );
    await started.passed;
    fake.signal(signal);

    expect(await fake.exited).toBe(0);
    expect(fake.signals).toEqual(["SIGTERM", "SIGINT"]);
    expect(events).toEqual(["beforeStart 1", "beforeStart 2", "afterStart", "beforeShutdown", "close", "afterShutdown"]);
    expect(fake.errors).toEqual([]);
  });

  it("runs composed fragments in their order and finds the failure of the second", async () => {
    const events: string[] = [];
    const fake = new FakeProcess(LOCAL_SERVER);
    const first = {
      beforeStart: [record(events, "first beforeStart")],
      afterStart: [record(events, "first afterStart")],
      onFailure: KNOWN_FAILURES,
    };
    const second = {
      beforeStart: [record(events, "second beforeStart")],
      afterStart: [fail(new OtherError("in second")), record(events, "second afterStart")],
      onFailure: [defineFailure(OtherError, (error) => `other ${error.detail}`)],
    };

    await runAppIn(
      { env: SERVER_ENV, module: () => probeModule(events), shutdownTimeoutMs: LONG_TIMEOUT_MS, hooks: composeHooks(first, second) },
      fake,
    );

    expect(await fake.exited).toBe(1);
    expect(events).toEqual(["first beforeStart", "second beforeStart", "first afterStart", "close"]);
    expect(fake.errors).toEqual(["other in second"]);
  });

  it("stops right after start when the signal came during start", async () => {
    const events: string[] = [];
    const gate = new Gate();
    const fake = new FakeProcess(LOCAL_SERVER);

    const run = runAppIn(
      {
        env: SERVER_ENV,
        module: () => probeModule(events),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: {
          beforeStart: [waitAt(events, "beforeStart", gate)],
          afterStart: [record(events, "afterStart")],
          beforeShutdown: [record(events, "beforeShutdown")],
        },
      },
      fake,
    );
    await vi.waitFor(() => expect(events).toContain("beforeStart"));
    fake.signal("SIGTERM");
    gate.open();
    await run;

    expect(await fake.exited).toBe(0);
    expect(events).toEqual(["beforeStart", "beforeStart done", "afterStart", "beforeShutdown", "close"]);
  });

  it("exits 1 at once on a second signal during shutdown", async () => {
    const events: string[] = [];
    const gate = new Gate();
    const fake = new FakeProcess(LOCAL_SERVER);

    await runAppIn(
      {
        env: SERVER_ENV,
        module: () => probeModule(events),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: { beforeShutdown: [waitAt(events, "beforeShutdown", gate)], afterShutdown: [record(events, "afterShutdown")] },
      },
      fake,
    );
    fake.signal("SIGTERM");
    await vi.waitFor(() => expect(events).toContain("beforeShutdown"));
    fake.signal("SIGINT");

    expect(await fake.exited).toBe(1);
    gate.open();
    await vi.waitFor(() => expect(events).toContain("afterShutdown"));
    expect(fake.exits).toEqual([1]);
  });

  it("exits 1 when shutdown outlives the timeout", async () => {
    const events: string[] = [];
    const gate = new Gate();
    const fake = new FakeProcess(LOCAL_SERVER);

    await runAppIn(
      {
        env: SERVER_ENV,
        module: () => probeModule(events),
        shutdownTimeoutMs: 50,
        hooks: { beforeShutdown: [waitAt(events, "beforeShutdown", gate)], afterShutdown: [record(events, "afterShutdown")] },
      },
      fake,
    );
    fake.signal("SIGTERM");

    expect(await fake.exited).toBe(1);
    expect(events).toEqual(["beforeShutdown"]);
    gate.open();
    await vi.waitFor(() => expect(events).toContain("afterShutdown"));
    expect(fake.exits).toEqual([1]);
    expect(fake.errors).toEqual([]);
  });

  it("demands HOST and PORT in env at compile time", () => {
    const fake = new FakeProcess({});
    const serve = (): Promise<void> =>
      runAppIn(
        { env: SERVER_ENV.and(WORK_ENV), module: (env) => probeModule([env.NAME]), shutdownTimeoutMs: 1, hooks: {} },
        fake,
      );
    const start = (): Promise<void> =>
      runAppIn(
        // @ts-expect-error server mode needs an env schema with HOST and PORT
        { env: WORK_ENV, module: () => probeModule([]), shutdownTimeoutMs: 1, hooks: {} },
        fake,
      );

    expect(serve).toBeTypeOf("function");
    expect(start).toBeTypeOf("function");
  });
});

describe("work", () => {
  it("runs work steps in order, closes and exits 0", async () => {
    const events: string[] = [];
    const fake = new FakeProcess({ NAME: "job" });

    await runAppIn(
      {
        env: WORK_ENV,
        module: (env) => {
          events.push(`module ${env.NAME}`);
          return probeModule(events);
        },
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: { beforeStart: [record(events, "beforeStart")], work: [record(events, "work 1"), record(events, "work 2")] },
      },
      fake,
    );

    expect(await fake.exited).toBe(0);
    expect(events).toEqual(["module job", "beforeStart", "work 1", "work 2", "close"]);
  });

  it("lets the work finish when a signal comes in the middle", async () => {
    const events: string[] = [];
    const gate = new Gate();
    const fake = new FakeProcess({ NAME: "job" });

    const run = runAppIn(
      {
        env: WORK_ENV,
        module: () => probeModule(events),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: { work: [waitAt(events, "work", gate)] },
      },
      fake,
    );
    await vi.waitFor(() => expect(events).toContain("work"));
    fake.signal("SIGTERM");
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(fake.exits).toEqual([]);
    gate.open();
    await run;

    expect(await fake.exited).toBe(0);
    expect(events).toEqual(["work", "work done", "close"]);
  });

  it("closes and exits 1 with the failure text when a work step fails", async () => {
    const events: string[] = [];
    const fake = new FakeProcess({ NAME: "job" });

    await runAppIn(
      {
        env: WORK_ENV,
        module: () => probeModule(events),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: { work: [fail(new KnownError("in work")), record(events, "work 2")], onFailure: KNOWN_FAILURES },
      },
      fake,
    );

    expect(await fake.exited).toBe(1);
    expect(events).toEqual(["close"]);
    expect(fake.errors).toEqual(["known in work"]);
  });
});

describe("failure", () => {
  it("rejects an invalid env with its text and never builds Nest", async () => {
    const module = vi.fn(() => probeModule([]));
    const fake = new FakeProcess({ HOST: "127.0.0.1" });

    await runAppIn({ env: SERVER_ENV, module, shutdownTimeoutMs: LONG_TIMEOUT_MS, hooks: {} }, fake);

    expect(await fake.exited).toBe(1);
    expect(module).not.toHaveBeenCalled();
    expect(fake.errors).toHaveLength(1);
    expect(fake.errors[0]).toMatch(/^Invalid environment:\n.*PORT/s);
  });

  it("closes the app and exits 1 with the text when beforeStart fails", async () => {
    const events: string[] = [];
    const fake = new FakeProcess(LOCAL_SERVER);

    await runAppIn(
      {
        env: SERVER_ENV,
        module: () => probeModule(events),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: { beforeStart: [fail(new KnownError("at start"))], afterStart: [record(events, "afterStart")], onFailure: KNOWN_FAILURES },
      },
      fake,
    );

    expect(await fake.exited).toBe(1);
    expect(events).toEqual(["close"]);
    expect(fake.errors).toEqual(["known at start"]);
  });

  it("keeps the original failure when close fails too", async () => {
    const fake = new FakeProcess(LOCAL_SERVER);

    await runAppIn(
      {
        env: SERVER_ENV,
        module: () => probeModule([], new Error("close broke")),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: { beforeStart: [fail(new KnownError("at start"))], onFailure: KNOWN_FAILURES },
      },
      fake,
    );

    expect(await fake.exited).toBe(1);
    expect(fake.errors).toEqual(["known at start"]);
  });

  it("writes an unknown error as the error object itself", async () => {
    const boom = new Error("boom");
    const fake = new FakeProcess(LOCAL_SERVER);

    await runAppIn(
      { env: SERVER_ENV, module: () => probeModule([]), shutdownTimeoutMs: LONG_TIMEOUT_MS, hooks: { beforeStart: [fail(boom)] } },
      fake,
    );

    expect(await fake.exited).toBe(1);
    expect(fake.errors).toHaveLength(1);
    expect(fake.errors[0]).toBe(boom);
  });

  it("uses bootstrap failures when the app gives none", async () => {
    const fake = new FakeProcess(LOCAL_SERVER);

    await runAppIn(
      {
        env: SERVER_ENV,
        module: () => probeModule([]),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: { beforeStart: [fail(invalidEnvError())] },
      },
      fake,
    );

    expect(await fake.exited).toBe(1);
    expect(fake.errors).toHaveLength(1);
    expect(fake.errors[0]).toMatch(/^Invalid environment:\n.*NAME/s);
  });

  it("asks app failures before bootstrap failures", async () => {
    const fake = new FakeProcess(LOCAL_SERVER);

    await runAppIn(
      {
        env: SERVER_ENV,
        module: () => probeModule([]),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: {
          beforeStart: [fail(invalidEnvError())],
          onFailure: [defineFailure(InvalidEnvError, () => "app text")],
        },
      },
      fake,
    );

    expect(await fake.exited).toBe(1);
    expect(fake.errors).toEqual(["app text"]);
  });

  it("answers a crash with the failure text and exit 1 without closing the app", async () => {
    const events: string[] = [];
    const started = new Gate();
    const fake = new FakeProcess(LOCAL_SERVER);

    await runAppIn(
      {
        env: SERVER_ENV,
        module: () => probeModule(events),
        shutdownTimeoutMs: LONG_TIMEOUT_MS,
        hooks: { afterStart: [keep(), () => started.open()], onFailure: KNOWN_FAILURES },
      },
      fake,
    );
    await started.passed;
    fake.crash(new KnownError("lock lost"));

    expect(await fake.exited).toBe(1);
    expect(fake.errors).toEqual(["known lock lost"]);
    expect(events).toEqual([]);
  });
});
