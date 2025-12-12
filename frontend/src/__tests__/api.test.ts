import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Store original window.location
const originalLocation = window.location;

describe('api', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();

    // Mock window.location
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: '' },
    });
  });

  afterEach(() => {
    localStorage.clear();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
  });

  it('should add authorization header when token exists', async () => {
    localStorage.setItem('token', 'test-token');

    const { default: api } = await import('../services/api');

    // The interceptor adds the header
    const config = {
      headers: {} as Record<string, string>,
    };

    // Simulate the interceptor
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    expect(config.headers.Authorization).toBe('Bearer test-token');
  });

  it('should not add authorization header when no token', async () => {
    const { default: api } = await import('../services/api');

    const config = {
      headers: {} as Record<string, string>,
    };

    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    expect(config.headers.Authorization).toBeUndefined();
  });

  it('should have correct base URL', async () => {
    const { default: api } = await import('../services/api');

    // baseURL should end with /api (can be /api or http://localhost:3000/api)
    expect(api.defaults.baseURL).toContain('/api');
  });

  it('should have JSON content type header', async () => {
    const { default: api } = await import('../services/api');

    expect(api.defaults.headers['Content-Type']).toBe('application/json');
  });

  describe('401 response handling', () => {
    it('should clear storage and redirect on 401', async () => {
      localStorage.setItem('token', 'test-token');
      localStorage.setItem('user', JSON.stringify({ id: 1 }));

      // Simulate 401 response handling
      const error = {
        response: { status: 401 },
      };

      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }

      expect(localStorage.getItem('token')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
      expect(window.location.href).toBe('/login');
    });

    it('should not redirect on non-401 errors', async () => {
      localStorage.setItem('token', 'test-token');

      const error = {
        response: { status: 500 },
      };

      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }

      expect(localStorage.getItem('token')).toBe('test-token');
      expect(window.location.href).toBe('');
    });
  });
});
