import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import BooksListPage from '../pages/BooksListPage';
import { booksService } from '../services/books.service';
import { AuthProvider } from '../contexts/AuthContext';

vi.mock('../services/books.service', () => ({
  booksService: {
    getBooks: vi.fn(),
    getFilters: vi.fn(),
    deleteBook: vi.fn(),
    exportCsv: vi.fn(),
  },
}));

vi.mock('../services/auth.service', () => ({
  authService: {
    getToken: vi.fn().mockReturnValue('test-token'),
    getUser: vi.fn().mockReturnValue({ id: 1, email: 'test@test.com', name: 'Test' }),
    isAuthenticated: vi.fn().mockReturnValue(true),
  },
}));

const mockBooks = [
  {
    id: 1,
    title: 'El Quijote',
    authorId: 1,
    publisherId: 1,
    genreId: 1,
    price: 29.99,
    available: true,
    imageUrl: '/uploads/quijote.jpg',
    author: { id: 1, name: 'Cervantes' },
    publisher: { id: 1, name: 'Editorial Planeta' },
    genre: { id: 1, name: 'Novela' },
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: 2,
    title: 'Cien Anos de Soledad',
    authorId: 2,
    publisherId: 2,
    genreId: 1,
    price: 24.99,
    available: false,
    imageUrl: null,
    author: { id: 2, name: 'Garcia Marquez' },
    publisher: { id: 2, name: 'Sudamericana' },
    genre: { id: 1, name: 'Novela' },
    createdAt: '2024-01-02',
    updatedAt: '2024-01-02',
  },
];

const mockFiltersData = {
  authors: [{ id: 1, name: 'Cervantes' }, { id: 2, name: 'Garcia Marquez' }],
  publishers: [{ id: 1, name: 'Editorial Planeta' }, { id: 2, name: 'Sudamericana' }],
  genres: [{ id: 1, name: 'Novela' }],
};

const mockMeta = {
  total: 2,
  page: 1,
  limit: 10,
  totalPages: 1,
};

const renderBooksListPage = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <BooksListPage />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('BooksListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (booksService.getBooks as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: mockBooks,
      meta: mockMeta,
    });
    (booksService.getFilters as ReturnType<typeof vi.fn>).mockResolvedValue(mockFiltersData);
  });

  it('renders loading state initially', () => {
    renderBooksListPage();

    expect(screen.getByText('Listado de Libros')).toBeInTheDocument();
  });

  it('renders books list after loading', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    expect(screen.getByText('Cien Anos de Soledad')).toBeInTheDocument();
    // Authors might appear multiple times (in filters and table)
    expect(screen.getAllByText('Cervantes').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Garcia Marquez').length).toBeGreaterThan(0);
  });

  it('displays book prices correctly', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('$30')).toBeInTheDocument(); // Chilean format
    });
    expect(screen.getByText('$25')).toBeInTheDocument(); // Chilean format
  });

  it('shows availability status', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getAllByText('Disponible').length).toBeGreaterThan(0);
    });
    expect(screen.getAllByText('No disponible').length).toBeGreaterThan(0);
  });

  it('shows empty state when no books', async () => {
    (booksService.getBooks as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    });

    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('No se encontraron libros')).toBeInTheDocument();
    });
  });

  it('shows error message on fetch failure', async () => {
    (booksService.getBooks as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Network error'));

    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('Error al cargar los libros')).toBeInTheDocument();
    });
  });

  it('has link to create new book', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    const newBookLink = screen.getByRole('link', { name: /nuevo libro/i });
    expect(newBookLink).toHaveAttribute('href', '/books/new');
  });

  it('has export CSV button', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /exportar csv/i })).toBeInTheDocument();
  });

  it('calls exportCsv when clicking export button', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    const exportButton = screen.getByRole('button', { name: /exportar csv/i });
    fireEvent.click(exportButton);

    expect(booksService.exportCsv).toHaveBeenCalled();
  });

  it('shows error when export fails', async () => {
    (booksService.exportCsv as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Export failed'));

    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    const exportButton = screen.getByRole('button', { name: /exportar csv/i });
    fireEvent.click(exportButton);

    await waitFor(() => {
      expect(screen.getByText('Error al exportar los libros')).toBeInTheDocument();
    });
  });

  it('has view, edit, and delete links for each book', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    const viewLinks = screen.getAllByRole('link', { name: /ver/i });
    const editLinks = screen.getAllByRole('link', { name: /editar/i });
    const deleteButtons = screen.getAllByRole('button', { name: /eliminar/i });

    expect(viewLinks).toHaveLength(2);
    expect(editLinks).toHaveLength(2);
    expect(deleteButtons).toHaveLength(2);
  });

  it('deletes book when confirmed', async () => {
    (booksService.deleteBook as ReturnType<typeof vi.fn>).mockResolvedValue({});

    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    // Click delete button to open modal
    const deleteButtons = screen.getAllByRole('button', { name: /eliminar/i });
    fireEvent.click(deleteButtons[0]);

    // Wait for modal and click confirm button
    await waitFor(() => {
      expect(screen.getByText(/esta acción no se puede deshacer/i)).toBeInTheDocument();
    });

    const confirmButtons = screen.getAllByRole('button', { name: /eliminar/i });
    const modalConfirmButton = confirmButtons[confirmButtons.length - 1];
    fireEvent.click(modalConfirmButton);

    await waitFor(() => {
      expect(booksService.deleteBook).toHaveBeenCalledWith(1);
    });
  });

  it('does not delete book when cancelled', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    // Click delete button to open modal
    const deleteButtons = screen.getAllByRole('button', { name: /eliminar/i });
    fireEvent.click(deleteButtons[0]);

    // Wait for modal and click cancel button
    await waitFor(() => {
      expect(screen.getByText(/esta acción no se puede deshacer/i)).toBeInTheDocument();
    });

    const cancelButton = screen.getByRole('button', { name: /cancelar/i });
    fireEvent.click(cancelButton);

    expect(booksService.deleteBook).not.toHaveBeenCalled();
  });

  it('shows error when delete fails', async () => {
    (booksService.deleteBook as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Delete failed'));

    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    // Click delete button to open modal
    const deleteButtons = screen.getAllByRole('button', { name: /eliminar/i });
    fireEvent.click(deleteButtons[0]);

    // Wait for modal and click confirm button
    await waitFor(() => {
      expect(screen.getByText(/esta acción no se puede deshacer/i)).toBeInTheDocument();
    });

    const confirmButtons = screen.getAllByRole('button', { name: /eliminar/i });
    const modalConfirmButton = confirmButtons[confirmButtons.length - 1];
    fireEvent.click(modalConfirmButton);

    await waitFor(() => {
      expect(screen.getByText('Error al eliminar el libro')).toBeInTheDocument();
    });
  });

  it('displays total count of books', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText(/mostrando 2 de 2 libros/i)).toBeInTheDocument();
    });
  });

  it('fetches filters on mount', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(booksService.getFilters).toHaveBeenCalled();
    });
  });

  it('renders book image when available', async () => {
    renderBooksListPage();

    await waitFor(() => {
      expect(screen.getByText('El Quijote')).toBeInTheDocument();
    });

    const images = screen.getAllByRole('img');
    expect(images.length).toBeGreaterThan(0);
    expect(images[0].getAttribute('src')).toContain('/uploads/quijote.jpg');
  });
});
