import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { PinoLoggerService } from '../logger/pino-logger.service';
import { RequestWithId } from '../middleware/request-context.middleware';

export interface ErrorResponseBody {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  requestId: string | null;
  timestamp: string;
}

/**
 * Formats all HTTP and unexpected exceptions into a consistent JSON error envelope
 * correlated with X-Request-Id.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: PinoLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithId>();

    const isHttpException = exception instanceof HttpException;
    const statusCode = isHttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    let error = isHttpException ? exception.name : 'InternalServerError';
    let message: string | string[] = 'Internal server error';

    if (isHttpException) {
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const payload = exceptionResponse as Record<string, unknown>;
        if (typeof payload.error === 'string') {
          error = payload.error;
        }
        if (typeof payload.message === 'string' || Array.isArray(payload.message)) {
          message = payload.message as string | string[];
        }
      }
    } else if (exception instanceof Error) {
      this.logger.error(
        `Unhandled exception on ${request.method} ${request.originalUrl || request.url}: ${exception.message}`,
        exception.stack,
        AllExceptionsFilter.name,
      );
    } else {
      this.logger.error(
        `Unhandled non-error exception on ${request.method} ${request.originalUrl || request.url}`,
        undefined,
        AllExceptionsFilter.name,
      );
    }

    const body: ErrorResponseBody = {
      statusCode,
      error,
      message,
      path: request.originalUrl || request.url,
      requestId: request.requestId ?? null,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(body);
  }
}
