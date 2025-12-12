import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { Response } from 'express';
import { BooksController } from '../src/books/books.controller';
import { BooksService } from '../src/books/books.service';

describe('BooksController', () => {
  let controller: BooksController;
  let booksService: BooksService;

  const mockBook = {
    id: 1,
    title: 'Test Book',
    authorId: 1,
    publisherId: 1,
    genreId: 1,
    price: 29.99,
    available: true,
    author: { id: 1, name: 'Test Author' },
    publisher: { id: 1, name: 'Test Publisher' },
    genre: { id: 1, name: 'Fiction' },
  };

  const mockBooksService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    exportToCsv: jest.fn(),
    getFilters: jest.fn(),
  };

  const mockRequest = {
    user: { id: 1, email: 'test@example.com' },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [{ provide: BooksService, useValue: mockBooksService }],
    }).compile();

    controller = module.get<BooksController>(BooksController);
    booksService = module.get<BooksService>(BooksService);

    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return paginated books', async () => {
      const expectedResult = {
        data: [mockBook],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      };
      mockBooksService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll({ page: 1, limit: 10 });

      expect(result).toEqual(expectedResult);
      expect(mockBooksService.findAll).toHaveBeenCalledWith({ page: 1, limit: 10 });
    });

    it('should pass filters to service', async () => {
      const query = {
        search: 'test',
        genre: 'Fiction',
        author: 'Author',
        publisher: 'Publisher',
        available: true,
        page: 1,
        limit: 10,
        sortBy: 'title',
        sortOrder: 'ASC' as const,
      };

      mockBooksService.findAll.mockResolvedValue({ data: [], meta: {} });

      await controller.findAll(query);

      expect(mockBooksService.findAll).toHaveBeenCalledWith(query);
    });
  });

  describe('findOne', () => {
    it('should return a book by id', async () => {
      mockBooksService.findOne.mockResolvedValue(mockBook);

      const result = await controller.findOne(1);

      expect(result).toEqual(mockBook);
      expect(mockBooksService.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('create', () => {
    it('should create a new book', async () => {
      const createBookDto = {
        title: 'New Book',
        authorName: 'Author',
        publisherName: 'Publisher',
        genreName: 'Fiction',
        price: 19.99,
      };

      mockBooksService.create.mockResolvedValue(mockBook);

      const result = await controller.create(createBookDto, mockRequest as any);

      expect(result).toEqual(mockBook);
      expect(mockBooksService.create).toHaveBeenCalledWith(createBookDto, 1);
    });
  });

  describe('update', () => {
    it('should update a book', async () => {
      const updateBookDto = { title: 'Updated Title' };
      mockBooksService.update.mockResolvedValue({ ...mockBook, ...updateBookDto });

      const result = await controller.update(1, updateBookDto, mockRequest as any);

      expect(result.title).toBe('Updated Title');
      expect(mockBooksService.update).toHaveBeenCalledWith(1, updateBookDto, 1);
    });
  });

  describe('remove', () => {
    it('should delete a book', async () => {
      mockBooksService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(1, mockRequest as any);

      expect(result).toEqual({ message: 'Book deleted successfully' });
      expect(mockBooksService.remove).toHaveBeenCalledWith(1, 1);
    });
  });

  describe('exportCsv', () => {
    it('should export books to CSV', async () => {
      const csvContent = 'id,title\n1,Test Book';
      mockBooksService.exportToCsv.mockResolvedValue(csvContent);

      const mockResponse = {
        setHeader: jest.fn(),
        send: jest.fn(),
      } as unknown as Response;

      await controller.exportCsv(mockResponse);

      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Content-Type',
        'text/csv',
      );
      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'Content-Disposition',
        'attachment; filename=books.csv',
      );
      expect(mockResponse.send).toHaveBeenCalledWith(csvContent);
    });
  });

  describe('getFilters', () => {
    it('should return available filters', async () => {
      const filters = {
        authors: [{ id: 1, name: 'Author' }],
        publishers: [{ id: 1, name: 'Publisher' }],
        genres: [{ id: 1, name: 'Genre' }],
      };
      mockBooksService.getFilters.mockResolvedValue(filters);

      const result = await controller.getFilters();

      expect(result).toEqual(filters);
    });
  });

  describe('uploadImage', () => {
    it('should return image URL when file is uploaded', async () => {
      const mockFile = {
        filename: 'book-123456789.jpg',
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
      } as Express.Multer.File;

      const result = await controller.uploadImage(mockFile);

      expect(result).toEqual({
        imageUrl: '/uploads/book-123456789.jpg',
      });
    });

    it('should throw BadRequestException when no file is uploaded', async () => {
      await expect(controller.uploadImage(undefined as any)).rejects.toThrow(
        BadRequestException,
      );
      await expect(controller.uploadImage(undefined as any)).rejects.toThrow(
        'No file uploaded',
      );
    });

    it('should throw BadRequestException when file is null', async () => {
      await expect(controller.uploadImage(null as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should return correct path format for different filenames', async () => {
      const mockFile = {
        filename: 'book-987654321.png',
        originalname: 'cover.png',
        mimetype: 'image/png',
        size: 2048,
      } as Express.Multer.File;

      const result = await controller.uploadImage(mockFile);

      expect(result.imageUrl).toBe('/uploads/book-987654321.png');
    });
  });
});
