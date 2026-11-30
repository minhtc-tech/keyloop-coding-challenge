import { randomUUID } from 'crypto';
import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { REQUEST_ID_HEADER, REQUEST_ID_RESPONSE_HEADER } from '../constants/headers.constant';
import { PinoLoggerService } from '../logger/pino-logger.service';

export interface RequestWithId extends Request {
  requestId?: string;
}

/**
 * Propagates or generates X-Request-Id and logs RED-friendly JSON request summaries
 * (requestId, method, path, statusCode, durationMs) without exposing customer PII.
 */
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(private readonly logger: PinoLoggerService) {}

  use(req: RequestWithId, res: Response, next: NextFunction): void {
    const incomingHeader = req.headers[REQUEST_ID_HEADER];
    const requestId =
      typeof incomingHeader === 'string' && incomingHeader.trim().length > 0
        ? incomingHeader.trim()
        : randomUUID();

    req.requestId = requestId;
    res.setHeader(REQUEST_ID_RESPONSE_HEADER, requestId);

    const startedAtNs = process.hrtime.bigint();

    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAtNs) / 1_000_000;

      this.logger.logHttpRequest({
        requestId,
        method: req.method,
        path: req.originalUrl || req.url,
        statusCode: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
      });
    });

    next();
  }
}
