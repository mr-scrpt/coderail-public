import type { INestApplicationContext } from "@nestjs/common";
import type { Failure } from "./failure";

export type AppStep = (app: INestApplicationContext) => Promise<void> | void;

export interface AppHooks {
  readonly beforeStart?: readonly AppStep[];
  readonly afterStart?: readonly AppStep[];
  readonly beforeShutdown?: readonly AppStep[];
  readonly afterShutdown?: readonly AppStep[];
  readonly work?: readonly AppStep[];
  readonly onFailure?: readonly Failure[];
}

export interface ServerEnv {
  HOST: string;
  PORT: number;
}

type HasWork<P extends readonly AppHooks[]> = true extends {
  [K in keyof P]: P[K] extends { readonly work: readonly AppStep[] } ? true : false;
}[number]
  ? true
  : false;

export type ComposedHooks<P extends readonly AppHooks[]> =
  HasWork<P> extends true
    ? AppHooks & { readonly work: readonly AppStep[]; readonly onFailure: readonly Failure[] }
    : AppHooks & { readonly work?: undefined; readonly onFailure: readonly Failure[] };

type StepKey = "beforeStart" | "afterStart" | "beforeShutdown" | "afterShutdown" | "work";

function joinSteps(parts: readonly AppHooks[], key: StepKey): readonly AppStep[] {
  return parts.flatMap((part) => part[key] ?? []);
}

function stepsUnder(parts: readonly AppHooks[], key: StepKey): AppHooks {
  const steps = joinSteps(parts, key);
  return steps.length > 0 ? { [key]: steps } : {};
}

export function composeHooks<P extends readonly AppHooks[]>(...parts: P): ComposedHooks<P>;
export function composeHooks(...parts: readonly AppHooks[]): AppHooks {
  return {
    ...stepsUnder(parts, "beforeStart"),
    ...stepsUnder(parts, "afterStart"),
    ...stepsUnder(parts, "beforeShutdown"),
    ...stepsUnder(parts, "afterShutdown"),
    ...(parts.some((part) => part.work !== undefined) ? { work: joinSteps(parts, "work") } : {}),
    onFailure: parts.flatMap((part) => part.onFailure ?? []),
  };
}
