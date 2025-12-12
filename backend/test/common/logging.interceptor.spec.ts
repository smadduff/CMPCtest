import { ExecutionContext, CallHandler } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { LoggingInterceptor } from '../../src/common/interceptors/logging.interceptor';
import { LoggerService } from '../../src/common/services/logger.service';

describe('LoggingInterceptor', () => {
  let interceptor: LoggingInterceptor;
  let mockLogger: jest.Mocked<LoggerService>;

  beforeEach(() => {
    mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
      verbose: jest.fn(),
      audit: jest.fn(),
    } as any;

    interceptor = new LoggingInterceptor(mockLogger);
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  it('should log incoming request and response', (done) => {
    const mockRequest = {
      method: 'GET',
      url: '/api/books',
      body: {},
      user: { email: 'test@example.com' },
    };

    const mockContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as unknown as ExecutionContext;

    const mockCallHandler: CallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(mockContext, mockCallHandler).subscribe(() => {
      expect(mockLogger.log).toHaveBeenCalledWith(
        'Incoming Request: GET /api/books',
        'LoggingInterceptor',
      );
      expect(mockLogger.log).toHaveBeenCalledWith(
        expect.stringContaining('Response: GET /api/books'),
        'LoggingInterceptor',
      );
      done();
    });
  });

  it('should log request body (sanitized)', (done) => {
    const mockRequest = {
      method: 'POST',
      url: '/api/auth/login',
      body: { email: 'test@example.com', password: 'secret123' },
      user: null,
    };

    const mockContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as unknown as ExecutionContext;

    const mockCallHandler: CallHandler = {
      handle: () => of({ token: 'jwt' }),
    };

    interceptor.intercept(mockContext, mockCallHandler).subscribe(() => {
      expect(mockLogger.debug).toHaveBeenCalledWith(
        expect.stringContaining('[REDACTED]'),
        'LoggingInterceptor',
      );
      done();
    });
  });

  it('should log error on failed request', (done) => {
    const mockRequest = {
      method: 'GET',
      url: '/api/books/999',
      body: {},
      user: null,
    };

    const mockContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as unknown as ExecutionContext;

    const mockError = new Error('Not found');

    const mockCallHandler: CallHandler = {
      handle: () => throwError(() => mockError),
    };

    interceptor.intercept(mockContext, mockCallHandler).subscribe({
      error: () => {
        expect(mockLogger.error).toHaveBeenCalledWith(
          expect.stringContaining('Error Response: GET /api/books/999'),
          expect.any(String),
          'LoggingInterceptor',
        );
        done();
      },
    });
  });

  it('should not log body when empty', (done) => {
    const mockRequest = {
      method: 'GET',
      url: '/api/books',
      body: {},
      user: null,
    };

    const mockContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as unknown as ExecutionContext;

    const mockCallHandler: CallHandler = {
      handle: () => of([]),
    };

    mockLogger.debug.mockClear();

    interceptor.intercept(mockContext, mockCallHandler).subscribe(() => {
      expect(mockLogger.debug).not.toHaveBeenCalled();
      done();
    });
  });
});
