import { z } from "zod";
import { defineFailure } from "./failure";
import type { Failure } from "./failure";

export class InvalidEnvError extends Error {
  constructor(readonly error: z.ZodError) {
    super(`Invalid environment:\n${z.prettifyError(error)}`);
    this.name = "InvalidEnvError";
  }
}

export const BOOTSTRAP_FAILURES: readonly Failure[] = [defineFailure(InvalidEnvError, (error) => error.message)];
