import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Book, BookFilters as BookFiltersType, FiltersData } from '../types';
import { booksService } from '../services/books.service';
import { useDebounce } from '../hooks/useDebounce';
import BookFilters from '../components/BookFilters';
import Pagination from '../components/Pagination';
import { ConfirmModal } from '../components/Modal';
import { getStaticUrl } from '../services/api';
import { formatPrice } from '../utils/format';

export default function BooksListPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersData, setFiltersData] = useState<FiltersData | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const debouncedSearch = useDebounce(searchValue, 300);

  const [filters, setFilters] = useState<BookFiltersType>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'DESC',
  });

  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; bookId: number | null; bookTitle: string }>({
    isOpen: false,
    bookId: null,
    bookTitle: '',
  });

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await booksService.getBooks({
        ...filters,
        search: debouncedSearch || undefined,
      });
      setBooks(response.data);
      setMeta(response.meta);
    } catch {
      setError('Error al cargar los libros');
    } finally {
      setLoading(false);
    }
  }, [filters, debouncedSearch]);

  const fetchFilters = useCallback(async () => {
    try {
      const data = await booksService.getFilters();
      setFiltersData(data);
    } catch {
      console.error('Error loading filters');
    }
  }, []);

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleFilterChange = (newFilters: BookFiltersType) => {
    setFilters(newFilters);
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const handleExportCsv = async () => {
    try {
      await booksService.exportCsv();
    } catch {
      setError('Error al exportar los libros');
    }
  };

  const openDeleteModal = (book: Book) => {
    setDeleteModal({ isOpen: true, bookId: book.id, bookTitle: book.title });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, bookId: null, bookTitle: '' });
  };

  const handleDelete = async () => {
    if (!deleteModal.bookId) return;

    try {
      await booksService.deleteBook(deleteModal.bookId);
      fetchBooks();
    } catch {
      setError('Error al eliminar el libro');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Listado de Libros</h1>
        <div className="space-x-2">
          <button
            onClick={handleExportCsv}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Exportar CSV
          </button>
          <Link
            to="/books/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
          >
            Nuevo Libro
          </Link>
        </div>
      </div>

      <BookFilters
        filters={filters}
        filtersData={filtersData}
        onFilterChange={handleFilterChange}
        onSearch={setSearchValue}
        searchValue={searchValue}
      />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No se encontraron libros
        </div>
      ) : (
        <>
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Libro
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Autor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Editorial
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Género
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Precio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {books.map((book) => (
                  <tr key={book.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {book.imageUrl && (
                          <img
                            src={getStaticUrl(book.imageUrl) || ''}
                            alt={book.title}
                            className="h-10 w-10 object-cover rounded mr-3"
                          />
                        )}
                        <div className="text-sm font-medium text-gray-900">
                          {book.title}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {book.author?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {book.publisher?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {book.genre?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatPrice(book.price)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          book.available
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {book.available ? 'Disponible' : 'No disponible'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <Link
                        to={`/books/${book.id}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Ver
                      </Link>
                      <Link
                        to={`/books/${book.id}/edit`}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        Editar
                      </Link>
                      <button
                        onClick={() => openDeleteModal(book)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 text-sm text-gray-500 text-center">
            Mostrando {books.length} de {meta.total} libros
          </div>

          <Pagination
            currentPage={meta.page}
            totalPages={meta.totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={handleDelete}
        title="Eliminar libro"
        message={`¿Está seguro de eliminar "${deleteModal.bookTitle}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        type="danger"
      />
    </div>
  );
}
