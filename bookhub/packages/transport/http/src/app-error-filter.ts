import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import type { Request, Response } from "express";
import { AppErrors, ERROR_REASONS } from "@packages/core";
import type { AppError } from "@packages/core";
import { AppErrorException } from "./app-error-exception";
import { HTTP_REASONS } from "./http-reasons";
import { PROBLEM_CONTENT_TYPE, toProblemDetails, toTransportProblemDetails } from "./problem-details";
import type { ProblemDetails, TransportRejection } from "./problem-details";

export const HTTP_TRANSPORT_OPTIONS = Symbol("HttpTransportOptions");

export interface HttpTransportOptions {
  readonly errorDomain: string;
  readonly errorTypeBase: string;
}

type RejectionReply = Pick<TransportRejection, "reason" | "detail">;

const TRANSPORT_REJECTIONS: Readonly<Partial<Record<number, RejectionReply>>> = {
  [HttpStatus.BAD_REQUEST]: { reason: HTTP_REASONS.MALFORMED_REQUEST, detail: "Request is malformed" },
  [HttpStatus.NOT_FOUND]: { reason: HTTP_REASONS.ROUTE_NOT_FOUND, detail: "Route not found" },
  [HttpStatus.PAYLOAD_TOO_LARGE]: { reason: HTTP_REASONS.PAYLOAD_TOO_LARGE, detail: "Request body is too large" },
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: {
    reason: HTTP_REASONS.UNSUPPORTED_MEDIA_TYPE,
    detail: "Request body encoding is not supported",
  },
};

const OTHER_REJECTION: RejectionReply = { reason: null, detail: "Request was rejected" };

function transportStatus(exception: unknown): number | null {
  if (exception instanceof HttpException) {
    return exception.getStatus();
  }
  if (typeof exception === "object" && exception !== null) {
    if ("statusCode" in exception && typeof exception.statusCode === "number") {
      return exception.statusCode;
    }
    if ("status" in exception && typeof exception.status === "number") {
      return exception.status;
    }
  }
  return null;
}

function isClientError(status: number): boolean {
  return status >= HttpStatus.BAD_REQUEST && status < HttpStatus.INTERNAL_SERVER_ERROR;
}

function describeFailure(exception: unknown): string {
  return exception instanceof Error ? (exception.stack ?? exception.message) : String(exception);
}

@Catch()
export class AppErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppErrorFilter.name);

  private readonly internalError: AppError;

  constructor(private readonly options: HttpTransportOptions) {
    this.internalError = AppErrors.internal("Internal server error", {
      reason: ERROR_REASONS.INTERNAL_ERROR,
      domain: options.errorDomain,
    });
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const problem = this.toProblem(exception, request.path);
    response.status(problem.status).header("Content-Type", PROBLEM_CONTENT_TYPE).json(problem);
  }

  private toProblem(exception: unknown, instance: string): ProblemDetails {
    if (exception instanceof AppErrorException) {
      return toProblemDetails(exception.appError, instance, this.options.errorTypeBase);
    }
    const status = transportStatus(exception);
    if (status !== null && isClientError(status)) {
      return toTransportProblemDetails(
        { status, ...(TRANSPORT_REJECTIONS[status] ?? OTHER_REJECTION) },
        instance,
        this.options.errorTypeBase,
      );
    }
    this.logger.error(describeFailure(exception));
    return toProblemDetails(this.internalError, instance, this.options.errorTypeBase);
  }
}
