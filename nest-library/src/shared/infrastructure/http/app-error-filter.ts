import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from "@nestjs/common";
import type { Response } from "express";
import { AppErrorException } from "../../kernel/app-result";

const STATUS_BY_KIND = {
  "not-found": HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
  "bad-request": HttpStatus.BAD_REQUEST,
};

@Catch(AppErrorException)
export class AppErrorFilter implements ExceptionFilter {
  catch(exception: AppErrorException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    response.status(STATUS_BY_KIND[exception.error.kind]).json({ error: { kind: exception.error.kind, message: exception.error.message } });
  }
}
