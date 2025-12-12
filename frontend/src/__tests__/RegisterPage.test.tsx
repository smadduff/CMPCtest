import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import RegisterPage from '../pages/RegisterPage';
import { AuthProvider } from '../contexts/AuthContext';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getToken: vi.fn().mockReturnValue(null),
    getUser: vi.fn().mockReturnValue(null),
    isAuthenticated: vi.fn().mockReturnValue(false),
  },
}));

const renderRegisterPage = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <RegisterPage />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders register form', () => {
    renderRegisterPage();

    expect(screen.getByText('CMPC Libros')).toBeInTheDocument();
    expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/correo electronico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contrasena/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /crear cuenta/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    renderRegisterPage();

    const submitButton = screen.getByRole('button', { name: /crear cuenta/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/el nombre es requerido/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/el correo es requerido/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/la contrasena es requerida/i)).toBeInTheDocument();
    });
  });

  it('validates email format', async () => {
    renderRegisterPage();

    const emailInput = screen.getByLabelText(/correo electronico/i);

    expect(emailInput).toBeInTheDocument();
    expect(emailInput).toHaveAttribute('type', 'email');
  });

  it('shows validation error for short password', async () => {
    renderRegisterPage();
    const user = userEvent.setup();

    const nameInput = screen.getByLabelText(/nombre completo/i);
    await user.type(nameInput, 'Test User');

    const emailInput = screen.getByLabelText(/correo electronico/i);
    await user.type(emailInput, 'test@example.com');

    const passwordInput = screen.getByLabelText(/contrasena/i);
    await user.type(passwordInput, '123');

    const submitButton = screen.getByRole('button', { name: /crear cuenta/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/la contrasena debe tener al menos 6 caracteres/i)
      ).toBeInTheDocument();
    });
  });

  it('displays link to login page', () => {
    renderRegisterPage();

    expect(screen.getByText(/ya tienes cuenta/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /iniciar sesion/i })).toBeInTheDocument();
  });

  it('has correct link to login page', () => {
    renderRegisterPage();

    const loginLink = screen.getByRole('link', { name: /iniciar sesion/i });
    expect(loginLink).toHaveAttribute('href', '/login');
  });
});
