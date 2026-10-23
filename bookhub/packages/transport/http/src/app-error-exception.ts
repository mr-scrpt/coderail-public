import type { AppError } from "@packages/core";

export class AppErrorException extends Error {
  constructor(readonly appError: AppError) {
    super(appError.message);
    this.name = "AppErrorException";
  }
}
