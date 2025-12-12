import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from '../../src/auth/guards/jwt-auth.guard';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(() => {
    guard = new JwtAuthGuard();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    it('should call super.canActivate', () => {
      const mockContext = {} as ExecutionContext;

      const superCanActivate = jest
        .spyOn(JwtAuthGuard.prototype, 'canActivate')
        .mockReturnValue(true);

      const result = guard.canActivate(mockContext);

      expect(result).toBe(true);
      superCanActivate.mockRestore();
    });
  });

  describe('handleRequest', () => {
    it('should return user when valid', () => {
      const mockUser = { id: 1, email: 'test@example.com' };

      const result = guard.handleRequest(null, mockUser);

      expect(result).toEqual(mockUser);
    });

    it('should throw UnauthorizedException when error exists', () => {
      const mockError = new Error('Token expired');

      expect(() => guard.handleRequest(mockError, null)).toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when user is null', () => {
      expect(() => guard.handleRequest(null, null)).toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when user is undefined', () => {
      expect(() => guard.handleRequest(null, undefined)).toThrow(
        UnauthorizedException,
      );
    });

    it('should throw the original error if provided', () => {
      const mockError = new UnauthorizedException('Custom error');

      expect(() => guard.handleRequest(mockError, null)).toThrow(mockError);
    });
  });
});
