import { describe, it, expect, vi, beforeEach } from 'vitest';
import { booksService } from '../services/books.service';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('booksService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getBooks', () => {
    it('should fetch books with default params', async () => {
      const mockResponse = {
        data: {
          data: {
            data: [{ id: 1, title: 'Test Book' }],
            meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
          },
        },
      };

      (api.get as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      const result = await booksService.getBooks();

      expect(api.get).toHaveBeenCalledWith('/books?');
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should fetch books with filters', async () => {
      const mockResponse = {
        data: {
          data: {
            data: [],
            meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
          },
        },
      };

      (api.get as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      await booksService.getBooks({
        search: 'test',
        genre: 'Fiction',
        page: 2,
        limit: 20,
      });

      expect(api.get).toHaveBeenCalledWith(
        expect.stringContaining('search=test')
      );
      expect(api.get).toHaveBeenCalledWith(
        expect.stringContaining('genre=Fiction')
      );
    });

    it('should ignore empty filter values', async () => {
      const mockResponse = {
        data: { data: { data: [], meta: {} } },
      };

      (api.get as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      await booksService.getBooks({
        search: '',
        genre: undefined,
        author: null as unknown as string,
      });

      expect(api.get).toHaveBeenCalledWith('/books?');
    });
  });

  describe('getBook', () => {
    it('should fetch single book by id', async () => {
      const mockBook = { id: 1, title: 'Test Book' };
      const mockResponse = { data: { data: mockBook } };

      (api.get as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      const result = await booksService.getBook(1);

      expect(api.get).toHaveBeenCalledWith('/books/1');
      expect(result).toEqual(mockBook);
    });
  });

  describe('createBook', () => {
    it('should create a new book', async () => {
      const newBook = {
        title: 'New Book',
        authorName: 'Author',
        publisherName: 'Publisher',
        genreName: 'Genre',
        price: 29.99,
      };
      const mockResponse = { data: { data: { id: 1, ...newBook } } };

      (api.post as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      const result = await booksService.createBook(newBook);

      expect(api.post).toHaveBeenCalledWith('/books', newBook);
      expect(result).toEqual(mockResponse.data.data);
    });
  });

  describe('updateBook', () => {
    it('should update existing book', async () => {
      const updateData = { title: 'Updated Title' };
      const mockResponse = { data: { data: { id: 1, ...updateData } } };

      (api.patch as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      const result = await booksService.updateBook(1, updateData);

      expect(api.patch).toHaveBeenCalledWith('/books/1', updateData);
      expect(result).toEqual(mockResponse.data.data);
    });
  });

  describe('deleteBook', () => {
    it('should delete book', async () => {
      (api.delete as ReturnType<typeof vi.fn>).mockResolvedValue({});

      await booksService.deleteBook(1);

      expect(api.delete).toHaveBeenCalledWith('/books/1');
    });
  });

  describe('uploadImage', () => {
    it('should upload image and return URL', async () => {
      const mockFile = new File([''], 'test.jpg', { type: 'image/jpeg' });
      const mockResponse = { data: { data: { imageUrl: '/uploads/test.jpg' } } };

      (api.post as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      const result = await booksService.uploadImage(mockFile);

      expect(api.post).toHaveBeenCalledWith(
        '/books/upload-image',
        expect.any(FormData),
        expect.objectContaining({
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      );
      expect(result).toBe('/uploads/test.jpg');
    });
  });

  describe('getFilters', () => {
    it('should fetch available filters', async () => {
      const mockFilters = {
        authors: [{ id: 1, name: 'Author' }],
        publishers: [{ id: 1, name: 'Publisher' }],
        genres: [{ id: 1, name: 'Genre' }],
      };
      const mockResponse = { data: { data: mockFilters } };

      (api.get as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      const result = await booksService.getFilters();

      expect(api.get).toHaveBeenCalledWith('/books/filters');
      expect(result).toEqual(mockFilters);
    });
  });

  describe('exportCsv', () => {
    it('should download CSV file', async () => {
      const mockBlob = new Blob(['csv data'], { type: 'text/csv' });
      const mockResponse = { data: mockBlob };

      (api.get as ReturnType<typeof vi.fn>).mockResolvedValue(mockResponse);

      // Mock URL and document methods
      const mockUrl = 'blob:test';
      const mockCreateObjectURL = vi.fn().mockReturnValue(mockUrl);
      const mockRevokeObjectURL = vi.fn();
      const mockAppendChild = vi.fn();
      const mockRemove = vi.fn();

      URL.createObjectURL = mockCreateObjectURL;
      URL.revokeObjectURL = mockRevokeObjectURL;

      const mockLink = {
        href: '',
        setAttribute: vi.fn(),
        click: vi.fn(),
        remove: mockRemove,
      };

      vi.spyOn(document, 'createElement').mockReturnValue(mockLink as unknown as HTMLAnchorElement);
      vi.spyOn(document.body, 'appendChild').mockImplementation(mockAppendChild);

      await booksService.exportCsv();

      expect(api.get).toHaveBeenCalledWith('/books/export/csv', {
        responseType: 'blob',
      });
      expect(mockLink.setAttribute).toHaveBeenCalledWith('download', 'books.csv');
      expect(mockLink.click).toHaveBeenCalled();
    });
  });
});
