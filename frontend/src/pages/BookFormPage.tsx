import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CreateBookData, Book } from '../types';
import { booksService } from '../services/books.service';
import { getStaticUrl } from '../services/api';

export default function BookFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateBookData>();

  useEffect(() => {
    if (isEditing && id) {
      const fetchBook = async () => {
        setLoading(true);
        try {
          const book = await booksService.getBook(Number(id));
          setValue('title', book.title);
          setValue('authorName', book.author.name);
          setValue('publisherName', book.publisher.name);
          setValue('genreName', book.genre.name);
          setValue('price', book.price);
          setValue('available', book.available);
          if (book.imageUrl) {
            setValue('imageUrl', book.imageUrl);
            setImagePreview(book.imageUrl);
          }
        } catch {
          setError('Error al cargar el libro');
        } finally {
          setLoading(false);
        }
      };
      fetchBook();
    }
  }, [id, isEditing, setValue]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);

    try {
      const imageUrl = await booksService.uploadImage(file);
      setValue('imageUrl', imageUrl);
      setImagePreview(imageUrl);
    } catch {
      setError('Error al subir la imagen');
    } finally {
      setUploadingImage(false);
    }
  };

  const onSubmit = async (data: CreateBookData) => {
    setLoading(true);
    setError(null);

    try {
      if (isEditing && id) {
        await booksService.updateBook(Number(id), data);
      } else {
        await booksService.createBook(data);
      }
      navigate('/books');
    } catch {
      setError(
        isEditing ? 'Error al actualizar el libro' : 'Error al crear el libro'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEditing ? 'Editar Libro' : 'Nuevo Libro'}
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white shadow rounded-lg p-6 space-y-6"
      >
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Título *
          </label>
          <input
            id="title"
            type="text"
            {...register('title', {
              required: 'El título es requerido',
              maxLength: {
                value: 255,
                message: 'El título no puede exceder 255 caracteres',
              },
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="authorName" className="block text-sm font-medium text-gray-700 mb-1">
            Autor *
          </label>
          <input
            id="authorName"
            type="text"
            {...register('authorName', {
              required: 'El autor es requerido',
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.authorName && (
            <p className="mt-1 text-sm text-red-600">
              {errors.authorName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="publisherName" className="block text-sm font-medium text-gray-700 mb-1">
            Editorial *
          </label>
          <input
            id="publisherName"
            type="text"
            {...register('publisherName', {
              required: 'La editorial es requerida',
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.publisherName && (
            <p className="mt-1 text-sm text-red-600">
              {errors.publisherName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="genreName" className="block text-sm font-medium text-gray-700 mb-1">
            Género *
          </label>
          <input
            id="genreName"
            type="text"
            {...register('genreName', {
              required: 'El género es requerido',
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.genreName && (
            <p className="mt-1 text-sm text-red-600">
              {errors.genreName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
            Precio *
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            {...register('price', {
              required: 'El precio es requerido',
              min: {
                value: 0,
                message: 'El precio debe ser mayor o igual a 0',
              },
              valueAsNumber: true,
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
          )}
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="available"
            {...register('available')}
            defaultChecked={true}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="available"
            className="ml-2 block text-sm text-gray-700"
          >
            Disponible
          </label>
        </div>

        <div>
          <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
            Imagen
          </label>
          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            disabled={uploadingImage}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {uploadingImage && (
            <p className="mt-1 text-sm text-gray-500">Subiendo imagen...</p>
          )}
          {imagePreview && (
            <div className="mt-2">
              <img
                src={getStaticUrl(imagePreview) || ''}
                alt="Preview"
                className="h-32 w-32 object-cover rounded"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/books')}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading || uploadingImage}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? 'Guardando...'
              : isEditing
              ? 'Actualizar'
              : 'Crear'}
          </button>
        </div>
      </form>
    </div>
  );
}
