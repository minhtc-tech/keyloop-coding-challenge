import { Injectable, LoggerService } from '@nestjs/common';
import pino, { Logger as PinoLogger } from 'pino';

export interface HttpRequestLogPayload {
  requestId: string;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
}

/**
 * Structured JSON logger backed by Pino.
 * Emits machine-parseable logs to stdout without recording request bodies or PII.
 */
@Injectable()
export class PinoLoggerService implements LoggerService {
  private readonly logger: PinoLogger;

  constructor() {
    const level = process.env.LOG_LEVEL ?? 'info';
    this.logger = pino({
      level,
      timestamp: pino.stdTimeFunctions.isoTime,
      formatters: {
        level(label) {
          return { level: label };
        },
      },
      base: {
        service: 'sales-lead-management-api',
      },
    });
  }

  log(message: unknown, context?: string): void {
    this.logger.info({ context }, this.stringifyMessage(message));
  }

  error(message: unknown, trace?: string, context?: string): void {
    this.logger.error({ context, trace }, this.stringifyMessage(message));
  }

  warn(message: unknown, context?: string): void {
    this.logger.warn({ context }, this.stringifyMessage(message));
  }

  debug(message: unknown, context?: string): void {
    this.logger.debug({ context }, this.stringifyMessage(message));
  }

  verbose(message: unknown, context?: string): void {
    this.logger.trace({ context }, this.stringifyMessage(message));
  }

  logHttpRequest(payload: HttpRequestLogPayload): void {
    const level = payload.statusCode >= 500 ? 'error' : payload.statusCode >= 400 ? 'warn' : 'info';
    this.logger[level](payload, 'http_request');
  }

  private stringifyMessage(message: unknown): string {
    if (typeof message === 'string') {
      return message;
    }
    try {
      return JSON.stringify(message);
    } catch {
      return String(message);
    }
  }
}
