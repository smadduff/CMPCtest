import api from './api';
import {
  Book,
  BookFilters,
  CreateBookData,
  UpdateBookData,
  PaginatedResponse,
  ApiResponse,
  FiltersData,
} from '../types';

export const booksService = {
  async getBooks(
    filters: BookFilters = {}
  ): Promise<PaginatedResponse<Book>> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== null) {
        params.append(key, String(value));
      }
    });

    const response = await api.get<ApiResponse<PaginatedResponse<Book>>>(
      `/books?${params.toString()}`
    );
    return response.data.data;
  },

  async getBook(id: number): Promise<Book> {
    const response = await api.get<ApiResponse<Book>>(`/books/${id}`);
    return response.data.data;
  },

  async createBook(data: CreateBookData): Promise<Book> {
    const response = await api.post<ApiResponse<Book>>('/books', data);
    return response.data.data;
  },

  async updateBook(id: number, data: UpdateBookData): Promise<Book> {
    const response = await api.patch<ApiResponse<Book>>(`/books/${id}`, data);
    return response.data.data;
  },

  async deleteBook(id: number): Promise<void> {
    await api.delete(`/books/${id}`);
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('image', file);

    const response = await api.post<ApiResponse<{ imageUrl: string }>>(
      '/books/upload-image',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data.data.imageUrl;
  },

  async getFilters(): Promise<FiltersData> {
    const response = await api.get<ApiResponse<FiltersData>>('/books/filters');
    return response.data.data;
  },

  async exportCsv(): Promise<void> {
    const response = await api.get('/books/export/csv', {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'books.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
