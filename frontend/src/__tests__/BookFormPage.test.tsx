import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import BookFormPage from '../pages/BookFormPage';
import { AuthProvider } from '../contexts/AuthContext';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: undefined }),
  };
});

vi.mock('../services/books.service', () => ({
  booksService: {
    createBook: vi.fn().mockResolvedValue({ id: 1, title: 'Test Book' }),
    updateBook: vi.fn().mockResolvedValue({ id: 1, title: 'Updated Book' }),
    getBook: vi.fn().mockResolvedValue({
      id: 1,
      title: 'Existing Book',
      author: { name: 'Author' },
      publisher: { name: 'Publisher' },
      genre: { name: 'Genre' },
      price: 29.99,
      available: true,
      imageUrl: null,
    }),
    uploadImage: vi.fn().mockResolvedValue('/uploads/test-image.jpg'),
  },
}));

vi.mock('../services/auth.service', () => ({
  authService: {
    getToken: vi.fn().mockReturnValue('test-token'),
    getUser: vi.fn().mockReturnValue({ id: 1, email: 'test@example.com', name: 'Test' }),
    isAuthenticated: vi.fn().mockReturnValue(true),
  },
}));

const renderBookFormPage = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <BookFormPage />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('BookFormPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders create form with correct title', () => {
    renderBookFormPage();

    expect(screen.getByText('Nuevo Libro')).toBeInTheDocument();
  });

  it('renders all form fields', () => {
    renderBookFormPage();

    expect(screen.getByLabelText(/título/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/autor/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/editorial/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/género/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/precio/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/disponible/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/imagen/i)).toBeInTheDocument();
  });

  it('shows validation errors for required fields', async () => {
    renderBookFormPage();

    const submitButton = screen.getByRole('button', { name: /crear/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/el título es requerido/i)).toBeInTheDocument();
    });
  });

  it('has cancel button that navigates back', async () => {
    renderBookFormPage();

    const cancelButton = screen.getByRole('button', { name: /cancelar/i });
    fireEvent.click(cancelButton);

    expect(mockNavigate).toHaveBeenCalledWith('/books');
  });

  it('validates title max length', async () => {
    renderBookFormPage();
    const user = userEvent.setup();

    const titleInput = screen.getByLabelText(/título/i);
    const longTitle = 'a'.repeat(300);
    await user.type(titleInput, longTitle);

    const submitButton = screen.getByRole('button', { name: /crear/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/el título no puede exceder 255 caracteres/i)
      ).toBeInTheDocument();
    });
  });

  it('validates price input attributes', async () => {
    renderBookFormPage();

    const priceInput = screen.getByLabelText(/precio/i);

    // Check that price input has correct attributes
    expect(priceInput).toBeInTheDocument();
    expect(priceInput).toHaveAttribute('type', 'number');
    expect(priceInput).toHaveAttribute('min', '0');
  });

  it('checkbox is checked by default', () => {
    renderBookFormPage();

    const availableCheckbox = screen.getByLabelText(/disponible/i);
    expect(availableCheckbox).toBeChecked();
  });
});
