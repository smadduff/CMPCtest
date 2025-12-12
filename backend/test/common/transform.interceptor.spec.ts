import { ExecutionContext, CallHandler } from '@nestjs/common';
import { of } from 'rxjs';
import { TransformInterceptor } from '../../src/common/interceptors/transform.interceptor';

describe('TransformInterceptor', () => {
  let interceptor: TransformInterceptor<any>;

  beforeEach(() => {
    interceptor = new TransformInterceptor();
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  it('should transform response to standard format', (done) => {
    const mockData = { id: 1, name: 'Test' };

    const mockContext = {} as ExecutionContext;

    const mockCallHandler: CallHandler = {
      handle: () => of(mockData),
    };

    interceptor.intercept(mockContext, mockCallHandler).subscribe((result) => {
      expect(result).toEqual({
        success: true,
        data: mockData,
        timestamp: expect.any(String),
      });
      done();
    });
  });

  it('should handle array data', (done) => {
    const mockData = [
      { id: 1, name: 'Test 1' },
      { id: 2, name: 'Test 2' },
    ];

    const mockContext = {} as ExecutionContext;

    const mockCallHandler: CallHandler = {
      handle: () => of(mockData),
    };

    interceptor.intercept(mockContext, mockCallHandler).subscribe((result) => {
      expect(result).toEqual({
        success: true,
        data: mockData,
        timestamp: expect.any(String),
      });
      done();
    });
  });

  it('should handle null data', (done) => {
    const mockContext = {} as ExecutionContext;

    const mockCallHandler: CallHandler = {
      handle: () => of(null),
    };

    interceptor.intercept(mockContext, mockCallHandler).subscribe((result) => {
      expect(result).toEqual({
        success: true,
        data: null,
        timestamp: expect.any(String),
      });
      done();
    });
  });

  it('should handle undefined data', (done) => {
    const mockContext = {} as ExecutionContext;

    const mockCallHandler: CallHandler = {
      handle: () => of(undefined),
    };

    interceptor.intercept(mockContext, mockCallHandler).subscribe((result) => {
      expect(result).toEqual({
        success: true,
        data: undefined,
        timestamp: expect.any(String),
      });
      done();
    });
  });
});
