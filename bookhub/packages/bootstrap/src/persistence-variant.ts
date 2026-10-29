import type { z } from "zod";
import { InvalidEnvError } from "./bootstrap-failures";

export interface PersistenceVariant<Kind extends string, Config, Common, Module> {
  readonly kind: Kind;
  readonly schema: z.ZodType<Config>;
  module(config: Config, common: Common): Module;
}

export interface SelectedPersistence<Module> {
  readonly kind: string;
  readonly module: Module;
}

export class UnknownPersistenceError extends Error {
  constructor(readonly kind: string) {
    super(`Persistence ${kind} is not connected`);
    this.name = "UnknownPersistenceError";
  }
}

export function selectPersistence<Common, Module>(
  variants: readonly PersistenceVariant<string, unknown, Common, Module>[],
  common: Common,
): (raw: { readonly PERSISTENCE: string }) => SelectedPersistence<Module> {
  return (raw) => {
    const variant = variants.find((candidate) => candidate.kind === raw.PERSISTENCE);
    if (variant === undefined) {
      throw new UnknownPersistenceError(raw.PERSISTENCE);
    }
    const parsed = variant.schema.safeParse(raw);
    if (!parsed.success) {
      throw new InvalidEnvError(parsed.error);
    }
    return { kind: variant.kind, module: variant.module(parsed.data, common) };
  };
}
