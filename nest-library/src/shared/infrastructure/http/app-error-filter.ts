import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import type { Request, Response } from "express";
import { AppErrors } from "../../kernel/app-error";
import type { AppError } from "../../kernel/app-error";
import { APP_ERROR_DOMAIN, ERROR_REASONS } from "../../kernel/error-reasons";
import { AppErrorException } from "./app-error-exception";
import { PROBLEM_CONTENT_TYPE, toProblemDetails } from "./problem-details";

const INTERNAL_ERROR: AppError = AppErrors.internal("Internal server error", {
  reason: ERROR_REASONS.INTERNAL_ERROR,
  domain: APP_ERROR_DOMAIN,
});

const ERROR_BY_HTTP_STATUS: Readonly<Record<number, AppError>> = {
  [HttpStatus.BAD_REQUEST]: AppErrors.validationFailed("Request body is malformed", {
    reason: ERROR_REASONS.MALFORMED_REQUEST,
    domain: APP_ERROR_DOMAIN,
  }),
  [HttpStatus.NOT_FOUND]: AppErrors.notFound("Route not found", {
    reason: ERROR_REASONS.ROUTE_NOT_FOUND,
    domain: APP_ERROR_DOMAIN,
  }),
};

function toAppError(exception: unknown): AppError {
  if (exception instanceof AppErrorException) {
    return exception.appError;
  }
  if (exception instanceof HttpException) {
    return ERROR_BY_HTTP_STATUS[exception.getStatus()] ?? INTERNAL_ERROR;
  }
  return INTERNAL_ERROR;
}

@Catch()
export class AppErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const problem = toProblemDetails(toAppError(exception), request.path);
    response.status(problem.status).header("Content-Type", PROBLEM_CONTENT_TYPE).json(problem);
  }
}
