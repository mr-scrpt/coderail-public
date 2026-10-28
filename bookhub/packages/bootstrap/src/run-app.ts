import type { DynamicModule, INestApplicationContext, NestApplicationOptions } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { z } from "zod";
import type { AppHooks, AppStep, ServerEnv } from "./app-hooks";
import { BOOTSTRAP_FAILURES, InvalidEnvError } from "./bootstrap-failures";
import { failureText } from "./failure";
import type { Failure } from "./failure";
import { realProcess } from "./run-process";
import type { ProcessSignal, RunProcess } from "./run-process";

const SIGNALS: readonly ProcessSignal[] = ["SIGTERM", "SIGINT"];

const NEST_OPTIONS: NestApplicationOptions = { bufferLogs: true, autoFlushLogs: false, abortOnError: false };

interface AppOptions<E> {
  readonly module: (env: E) => DynamicModule;
  readonly shutdownTimeoutMs: number;
}

export interface ServerAppOptions<E> extends AppOptions<E> {
  readonly env: z.ZodType<E & ServerEnv>;
  readonly hooks: AppHooks & { readonly work?: undefined };
}

export interface WorkAppOptions<E> extends AppOptions<E> {
  readonly env: z.ZodType<E>;
  readonly hooks: AppHooks & { readonly work: readonly AppStep[] };
}

export type RunAppOptions<E> = ServerAppOptions<E> | WorkAppOptions<E>;

export function runApp<E>(options: RunAppOptions<E>): Promise<void> {
  return runAppIn(options, realProcess);
}

export async function runAppIn<E>(options: RunAppOptions<E>, port: RunProcess): Promise<void> {
  const run = new AppRun(options.hooks, options.shutdownTimeoutMs, port);
  run.guard();
  try {
    if (isWorkApp(options)) {
      await run.work(options);
    } else {
      await run.serve(options);
    }
  } catch (error) {
    await run.fail(error);
  }
}

function isWorkApp<E>(options: RunAppOptions<E>): options is WorkAppOptions<E> {
  return options.hooks.work !== undefined;
}

function parseEnv<E>(schema: z.ZodType<E>, env: RunProcess["env"]): E {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    throw new InvalidEnvError(parsed.error);
  }
  return parsed.data;
}

async function runSteps(steps: readonly AppStep[] | undefined, app: INestApplicationContext): Promise<void> {
  for (const step of steps ?? []) {
    await step(app);
  }
}

class AppRun {
  private readonly failures: readonly Failure[];
  private app: INestApplicationContext | undefined;
  private closing: Promise<void> | undefined;
  private stopTimer: NodeJS.Timeout | undefined;
  private signalled = false;
  private serving = false;
  private stopping = false;
  private exited = false;

  constructor(
    private readonly hooks: AppHooks,
    private readonly shutdownTimeoutMs: number,
    private readonly port: RunProcess,
  ) {
    this.failures = [...(hooks.onFailure ?? []), ...BOOTSTRAP_FAILURES];
  }

  guard(): void {
    this.port.onCrash((error) => this.crash(error));
    this.port.onSignal(SIGNALS, () => this.signal());
  }

  async serve<E>(options: ServerAppOptions<E>): Promise<void> {
    const env = parseEnv(options.env, this.port.env);
    const app = await NestFactory.create(options.module(env), NEST_OPTIONS);
    this.app = app;
    await runSteps(this.hooks.beforeStart, app);
    await app.listen(env.PORT, env.HOST);
    app.flushLogs();
    await runSteps(this.hooks.afterStart, app);
    this.serving = true;
    if (this.signalled) {
      await this.stop();
    }
  }

  async work<E>(options: WorkAppOptions<E>): Promise<void> {
    const env = parseEnv(options.env, this.port.env);
    const app = await NestFactory.createApplicationContext(options.module(env), NEST_OPTIONS);
    this.app = app;
    await runSteps(this.hooks.beforeStart, app);
    await runSteps(options.hooks.work, app);
    await this.close(app);
    this.exit(0);
  }

  async fail(error: unknown): Promise<void> {
    if (this.app !== undefined) {
      await this.closeWithin(this.app);
    }
    this.report(error);
    this.exit(1);
  }

  private signal(): void {
    if (this.signalled) {
      this.exit(1);
      return;
    }
    this.signalled = true;
    this.stopTimer = setTimeout(() => this.exit(1), this.shutdownTimeoutMs);
    if (this.serving) {
      void this.stop().catch((error: unknown) => this.fail(error));
    }
  }

  private async stop(): Promise<void> {
    if (this.stopping || this.app === undefined) {
      return;
    }
    this.stopping = true;
    const app = this.app;
    await runSteps(this.hooks.beforeShutdown, app);
    await this.close(app);
    await runSteps(this.hooks.afterShutdown, app);
    this.exit(0);
  }

  private crash(error: unknown): void {
    this.report(error);
    this.exit(1);
  }

  private close(app: INestApplicationContext): Promise<void> {
    this.closing ??= app.close();
    return this.closing;
  }

  private async closeWithin(app: INestApplicationContext): Promise<void> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, this.shutdownTimeoutMs);
    });
    try {
      await Promise.race([this.close(app).catch(() => undefined), timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  private report(error: unknown): void {
    if (this.exited) {
      return;
    }
    this.port.writeError(failureText(this.failures, error) ?? error);
  }

  private exit(code: number): void {
    if (this.exited) {
      return;
    }
    this.exited = true;
    clearTimeout(this.stopTimer);
    this.port.exit(code);
  }
}
