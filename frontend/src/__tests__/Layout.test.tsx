import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Layout from '../components/Layout';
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
    getToken: vi.fn().mockReturnValue('test-token'),
    getUser: vi.fn().mockReturnValue({
      id: 1,
      email: 'test@example.com',
      name: 'Test User',
    }),
    isAuthenticated: vi.fn().mockReturnValue(true),
    logout: vi.fn(),
  },
}));

import { authService } from '../services/auth.service';

const renderLayout = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <div>Test Content</div>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Layout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders children content', () => {
    renderLayout();

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('displays application title', () => {
    renderLayout();

    expect(screen.getByText('CMPC Libros')).toBeInTheDocument();
  });

  it('displays navigation links', () => {
    renderLayout();

    const links = screen.getAllByRole('link');
    const booksLinks = links.filter(link => link.textContent?.toLowerCase().includes('libro'));
    expect(booksLinks.length).toBeGreaterThan(0);
  });

  it('displays user email', () => {
    renderLayout();

    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('has logout button', () => {
    renderLayout();

    expect(screen.getByText(/cerrar sesión/i)).toBeInTheDocument();
  });

  it('calls logout and navigates on logout click', () => {
    renderLayout();

    const logoutButton = screen.getByText(/cerrar sesión/i);
    fireEvent.click(logoutButton);

    expect(authService.logout).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('has correct navigation link hrefs', () => {
    renderLayout();

    const links = screen.getAllByRole('link');
    const hrefs = links.map(link => link.getAttribute('href'));
    expect(hrefs).toContain('/books');
    expect(hrefs).toContain('/books/new');
  });

  it('title link navigates to books', () => {
    renderLayout();

    const titleLink = screen.getByRole('link', { name: /cmpc libros/i });
    expect(titleLink).toHaveAttribute('href', '/books');
  });
});
