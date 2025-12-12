import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { authService } from '../services/auth.service';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('login', () => {
    it('should store token and user on successful login', async () => {
      const mockResponse = {
        data: {
          data: {
            accessToken: 'test-token',
            user: { id: 1, email: 'test@test.com', name: 'Test' },
          },
        },
      };

      (api.post as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      const result = await authService.login({
        email: 'test@test.com',
        password: 'password',
      });

      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@test.com',
        password: 'password',
      });
      expect(localStorage.getItem('token')).toBe('test-token');
      expect(JSON.parse(localStorage.getItem('user')!)).toEqual({
        id: 1,
        email: 'test@test.com',
        name: 'Test',
      });
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should throw error on failed login', async () => {
      (api.post as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error('Invalid credentials')
      );

      await expect(
        authService.login({ email: 'test@test.com', password: 'wrong' })
      ).rejects.toThrow('Invalid credentials');
    });
  });

  describe('logout', () => {
    it('should clear token and user from localStorage', () => {
      localStorage.setItem('token', 'test-token');
      localStorage.setItem('user', JSON.stringify({ id: 1 }));

      authService.logout();

      expect(localStorage.getItem('token')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });
  });

  describe('getToken', () => {
    it('should return token from localStorage', () => {
      localStorage.setItem('token', 'test-token');

      expect(authService.getToken()).toBe('test-token');
    });

    it('should return null when no token', () => {
      expect(authService.getToken()).toBeNull();
    });
  });

  describe('getUser', () => {
    it('should return user from localStorage', () => {
      const user = { id: 1, email: 'test@test.com', name: 'Test' };
      localStorage.setItem('user', JSON.stringify(user));

      expect(authService.getUser()).toEqual(user);
    });

    it('should return null when no user', () => {
      expect(authService.getUser()).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      localStorage.setItem('token', 'test-token');

      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should return false when no token', () => {
      expect(authService.isAuthenticated()).toBe(false);
    });
  });
});
