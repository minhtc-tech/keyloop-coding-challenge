import { EventEmitter } from 'events';
import { Response } from 'express';
import { PinoLoggerService } from '../logger/pino-logger.service';
import { RequestContextMiddleware, RequestWithId } from './request-context.middleware';

describe('RequestContextMiddleware', () => {
  const mockLogger = {
    logHttpRequest: jest.fn(),
  } as unknown as PinoLoggerService;

  const middleware = new RequestContextMiddleware(mockLogger);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('propagates incoming X-Request-Id and logs request summary on finish', () => {
    const req = {
      headers: { 'x-request-id': 'trace-id-42' },
      method: 'GET',
      originalUrl: '/api/v1/leads',
    } as unknown as RequestWithId;

    const emitter = new EventEmitter();
    const setHeader = jest.fn();
    const res = Object.assign(emitter, {
      statusCode: 200,
      setHeader,
    }) as unknown as Response;

    const next = jest.fn();
    middleware.use(req, res, next);

    expect(req.requestId).toBe('trace-id-42');
    expect(setHeader).toHaveBeenCalledWith('X-Request-Id', 'trace-id-42');
    expect(next).toHaveBeenCalledTimes(1);

    emitter.emit('finish');

    expect(mockLogger.logHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        requestId: 'trace-id-42',
        method: 'GET',
        path: '/api/v1/leads',
        statusCode: 200,
        durationMs: expect.any(Number),
      }),
    );
  });

  it('generates a UUID X-Request-Id when header is absent', () => {
    const req = {
      headers: {},
      method: 'GET',
      url: '/api/v1/health',
    } as unknown as RequestWithId;

    const emitter = new EventEmitter();
    const setHeader = jest.fn();
    const res = Object.assign(emitter, {
      statusCode: 200,
      setHeader,
    }) as unknown as Response;

    middleware.use(req, res, jest.fn());

    expect(req.requestId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(setHeader).toHaveBeenCalledWith('X-Request-Id', req.requestId);
  });
});
