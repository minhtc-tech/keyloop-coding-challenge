import { ArgumentsHost, BadRequestException, HttpStatus } from '@nestjs/common';
import { PinoLoggerService } from '../logger/pino-logger.service';
import { AllExceptionsFilter } from './all-exceptions.filter';

describe('AllExceptionsFilter', () => {
  const mockLogger = {
    error: jest.fn(),
  } as unknown as PinoLoggerService;

  const filter = new AllExceptionsFilter(mockLogger);

  const createMockHost = () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const request = {
      method: 'POST',
      originalUrl: '/api/v1/leads/123/activities',
      requestId: 'req-abc-123',
    };
    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
        getRequest: () => request,
      }),
    } as unknown as ArgumentsHost;

    return { host, status, json };
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('formats HttpException consistently with requestId', () => {
    const { host, status, json } = createMockHost();
    const exception = new BadRequestException(['description must not be empty']);

    filter.catch(exception, host);

    expect(status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        error: 'Bad Request',
        message: ['description must not be empty'],
        path: '/api/v1/leads/123/activities',
        requestId: 'req-abc-123',
      }),
    );
  });

  it('maps unexpected errors to 500 without leaking internal error details', () => {
    const { host, status, json } = createMockHost();

    filter.catch(new Error('Database password invalid'), host);

    expect(mockLogger.error).toHaveBeenCalledTimes(1);
    expect(status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 500,
        error: 'InternalServerError',
        message: 'Internal server error',
        requestId: 'req-abc-123',
      }),
    );
  });
});
