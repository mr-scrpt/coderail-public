import type { Provider } from "@nestjs/common";
import type { Result } from "../../kernel/app-result";
import { AppErrorException } from "./app-error-exception";

export const HTTP_REPLIER = Symbol("HttpReplier");

export interface HttpReplier {
  reply<T, R>(result: Result<T>, project: (value: T) => R): R;
}

export function createHttpReplier(): HttpReplier {
  return {
    reply: (result, project) => {
      if (result.ok) {
        return project(result.value);
      }
      throw new AppErrorException(result.error);
    },
  };
}

export function provideHttpReplier(): Provider {
  return { provide: HTTP_REPLIER, useValue: createHttpReplier() };
}
