import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Book } from '../types';
import { booksService } from '../services/books.service';
import { getStaticUrl } from '../services/api';
import { ConfirmModal } from '../components/Modal';
import { formatPrice } from '../utils/format';

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    const fetchBook = async () => {
      if (!id) return;

      setLoading(true);
      try {
        const data = await booksService.getBook(Number(id));
        setBook(data);
      } catch {
        setError('Error al cargar el libro');
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const handleDelete = async () => {
    if (!book) return;

    try {
      await booksService.deleteBook(book.id);
      navigate('/books');
    } catch {
      setError('Error al eliminar el libro');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || 'Libro no encontrado'}</p>
        <Link to="/books" className="text-blue-600 hover:underline">
          Volver al listado
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Detalle del Libro</h1>
        <div className="space-x-2">
          <Link
            to={`/books/${book.id}/edit`}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700"
          >
            Editar
          </Link>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700"
          >
            Eliminar
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="md:flex">
          {book.imageUrl && (
            <div className="md:w-1/3 bg-gray-100 flex items-center justify-center p-4">
              <img
                src={getStaticUrl(book.imageUrl) || ''}
                alt={book.title}
                className="max-w-full max-h-80 object-contain"
              />
            </div>
          )}
          <div className={`p-6 ${book.imageUrl ? 'md:w-2/3' : 'w-full'}`}>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {book.title}
            </h2>

            <dl className="grid grid-cols-1 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Autor</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {book.author?.name}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">Editorial</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {book.publisher?.name}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">Género</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {book.genre?.name}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">Precio</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {formatPrice(book.price)}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Disponibilidad
                </dt>
                <dd className="mt-1">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      book.available
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {book.available ? 'Disponible' : 'No disponible'}
                  </span>
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Fecha de registro
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {new Date(book.createdAt).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">
                  Última actualización
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {new Date(book.updatedAt).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Link
          to="/books"
          className="text-blue-600 hover:underline text-sm"
        >
          ← Volver al listado
        </Link>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Eliminar libro"
        message={`¿Está seguro de eliminar "${book.title}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        type="danger"
      />
    </div>
  );
}
