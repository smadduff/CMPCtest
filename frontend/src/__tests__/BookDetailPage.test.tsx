import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import BookDetailPage from '../pages/BookDetailPage';
import { AuthProvider } from '../contexts/AuthContext';
import { booksService } from '../services/books.service';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: '1' }),
  };
});

vi.mock('../services/books.service', () => ({
  booksService: {
    getBook: vi.fn(),
    deleteBook: vi.fn(),
  },
}));

vi.mock('../services/auth.service', () => ({
  authService: {
    getToken: vi.fn().mockReturnValue('test-token'),
    getUser: vi.fn().mockReturnValue({ id: 1, email: 'test@example.com', name: 'Test' }),
    isAuthenticated: vi.fn().mockReturnValue(true),
  },
}));

const mockBook = {
  id: 1,
  title: 'Test Book',
  author: { id: 1, name: 'Test Author' },
  publisher: { id: 1, name: 'Test Publisher' },
  genre: { id: 1, name: 'Fiction' },
  price: 29.99,
  available: true,
  imageUrl: '/uploads/test.jpg',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-02T00:00:00Z',
};

const renderBookDetailPage = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <BookDetailPage />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('BookDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (booksService.getBook as ReturnType<typeof vi.fn>).mockResolvedValue(mockBook);
  });

  it('renders loading state initially', () => {
    renderBookDetailPage();

    expect(document.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('renders book details after loading', async () => {
    renderBookDetailPage();

    await waitFor(() => {
      expect(screen.getByText('Test Book')).toBeInTheDocument();
    });

    expect(screen.getByText('Test Author')).toBeInTheDocument();
    expect(screen.getByText('Test Publisher')).toBeInTheDocument();
    expect(screen.getByText('Fiction')).toBeInTheDocument();
    expect(screen.getByText('$30')).toBeInTheDocument(); // Chilean format rounds to integer
    expect(screen.getByText('Disponible')).toBeInTheDocument();
  });

  it('displays book image when available', async () => {
    renderBookDetailPage();

    await waitFor(() => {
      const image = screen.getByAltText('Test Book');
      expect(image.getAttribute('src')).toContain('/uploads/test.jpg');
    });
  });

  it('displays "No disponible" badge for unavailable books', async () => {
    (booksService.getBook as ReturnType<typeof vi.fn>).mockResolvedValue({
      ...mockBook,
      available: false,
    });

    renderBookDetailPage();

    await waitFor(() => {
      expect(screen.getByText('No disponible')).toBeInTheDocument();
    });
  });

  it('shows error message when book not found', async () => {
    (booksService.getBook as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error('Not found')
    );

    renderBookDetailPage();

    await waitFor(() => {
      expect(screen.getByText('Error al cargar el libro')).toBeInTheDocument();
    });
  });

  it('has edit and delete buttons', async () => {
    renderBookDetailPage();

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /editar/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /eliminar/i })).toBeInTheDocument();
    });
  });

  it('navigates to books list after successful delete', async () => {
    (booksService.deleteBook as ReturnType<typeof vi.fn>).mockResolvedValue(undefined);

    renderBookDetailPage();

    await waitFor(() => {
      expect(screen.getByText('Test Book')).toBeInTheDocument();
    });

    // Click delete button to open modal
    const deleteButton = screen.getByRole('button', { name: /eliminar/i });
    fireEvent.click(deleteButton);

    // Wait for modal and click confirm button
    await waitFor(() => {
      expect(screen.getByText(/esta acción no se puede deshacer/i)).toBeInTheDocument();
    });

    const confirmButtons = screen.getAllByRole('button', { name: /eliminar/i });
    const modalConfirmButton = confirmButtons[confirmButtons.length - 1]; // The one in the modal
    fireEvent.click(modalConfirmButton);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/books');
    });
  });

  it('does not delete when confirmation is cancelled', async () => {
    renderBookDetailPage();

    await waitFor(() => {
      expect(screen.getByText('Test Book')).toBeInTheDocument();
    });

    // Click delete button to open modal
    const deleteButton = screen.getByRole('button', { name: /eliminar/i });
    fireEvent.click(deleteButton);

    // Wait for modal and click cancel button
    await waitFor(() => {
      expect(screen.getByText(/esta acción no se puede deshacer/i)).toBeInTheDocument();
    });

    const cancelButton = screen.getByRole('button', { name: /cancelar/i });
    fireEvent.click(cancelButton);

    expect(booksService.deleteBook).not.toHaveBeenCalled();
  });

  it('has back to list link', async () => {
    renderBookDetailPage();

    await waitFor(() => {
      expect(screen.getByText(/volver al listado/i)).toBeInTheDocument();
    });
  });
});
