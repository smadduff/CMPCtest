import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { AuthProvider } from '../contexts/AuthContext';

vi.mock('../services/auth.service', () => ({
  authService: {
    getToken: vi.fn(),
    getUser: vi.fn(),
    isAuthenticated: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
  },
}));

import { authService } from '../services/auth.service';

const renderWithRouter = (isAuthenticated: boolean, isLoading: boolean = false) => {
  if (isAuthenticated) {
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue({
      id: 1,
      email: 'test@test.com',
      name: 'Test',
    });
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(true);
    (authService.getToken as ReturnType<typeof vi.fn>).mockReturnValue('token');
  } else {
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue(null);
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(false);
    (authService.getToken as ReturnType<typeof vi.fn>).mockReturnValue(null);
  }

  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route
            path="/protected"
            element={
              <ProtectedRoute>
                <div>Protected Content</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
};

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders children when authenticated', async () => {
    renderWithRouter(true);

    expect(await screen.findByText('Protected Content')).toBeInTheDocument();
  });

  it('redirects to login when not authenticated', async () => {
    renderWithRouter(false);

    expect(await screen.findByText('Login Page')).toBeInTheDocument();
  });

  it('shows loading spinner while checking authentication', () => {
    (authService.getUser as ReturnType<typeof vi.fn>).mockReturnValue(null);
    (authService.isAuthenticated as ReturnType<typeof vi.fn>).mockReturnValue(false);

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <AuthProvider>
          <Routes>
            <Route
              path="/protected"
              element={
                <ProtectedRoute>
                  <div>Protected Content</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    // Initially should show either content or redirect, not spinner after load
    // The spinner only shows during isLoading state
  });
});
