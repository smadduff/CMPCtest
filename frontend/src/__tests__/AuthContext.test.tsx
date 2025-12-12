import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { authService } from '../services/auth.service';

vi.mock('../services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getToken: vi.fn(),
    getUser: vi.fn(),
    isAuthenticated: vi.fn(),
  },
}));

const TestComponent = () => {
  const { user, isAuthenticated, isLoading, login, register, logout, error } = useAuth();

  return (
    <div>
      <span data-testid="loading">{isLoading ? 'loading' : 'not-loading'}</span>
      <span data-testid="authenticated">
        {isAuthenticated ? 'authenticated' : 'not-authenticated'}
      </span>
      <span data-testid="user">{user ? user.email : 'no-user'}</span>
      <span data-testid="error">{error || 'no-error'}</span>
      <button onClick={() => login({ email: 'test@test.com', password: 'pass' })}>
        Login
      </button>
      <button onClick={() => register({ email: 'new@test.com', password: 'pass123', name: 'New User' })}>
        Register
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('initializes with loading state', () => {
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue(null);
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(false);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');
  });

  it('loads user from storage on mount', async () => {
    const mockUser = { id: 1, email: 'stored@test.com', name: 'Stored User' };
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue(mockUser);
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(true);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('stored@test.com');
      expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');
    });
  });

  it('handles successful login', async () => {
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue(null);
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(false);
    (authService.login as ReturnType<typeof vi.fn>).mockResolvedValue({
      accessToken: 'token',
      user: { id: 1, email: 'new@test.com', name: 'New User' },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const loginButton = screen.getByText('Login');
    await act(async () => {
      loginButton.click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('new@test.com');
    });
  });

  it('handles login error', async () => {
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue(null);
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(false);
    (authService.login as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error('Invalid credentials')
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const loginButton = screen.getByText('Login');

    await act(async () => {
      loginButton.click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('error')).toHaveTextContent('Invalid credentials');
    });
  });

  it('handles logout', async () => {
    const mockUser = { id: 1, email: 'test@test.com', name: 'Test' };
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue(mockUser);
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(true);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');
    });

    const logoutButton = screen.getByText('Logout');
    await act(async () => {
      logoutButton.click();
    });

    expect(authService.logout).toHaveBeenCalled();
    expect(screen.getByTestId('user')).toHaveTextContent('no-user');
  });

  it('throws error when useAuth is used outside provider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useAuth must be used within an AuthProvider');

    consoleError.mockRestore();
  });

  it('handles successful registration', async () => {
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue(null);
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(false);
    (authService.register as ReturnType<typeof vi.fn>).mockResolvedValue({
      accessToken: 'token',
      user: { id: 2, email: 'new@test.com', name: 'New User' },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const registerButton = screen.getByText('Register');
    await act(async () => {
      registerButton.click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('new@test.com');
    });
  });

  it('handles registration error', async () => {
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue(null);
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(false);
    (authService.register as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error('Email already registered')
    );

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const registerButton = screen.getByText('Register');

    await act(async () => {
      registerButton.click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('error')).toHaveTextContent('Email already registered');
    });
  });
});
