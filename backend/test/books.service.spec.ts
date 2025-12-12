import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { BooksService } from '../src/books/books.service';
import { Book } from '../src/books/entities/book.entity';
import { Author } from '../src/books/entities/author.entity';
import { Publisher } from '../src/books/entities/publisher.entity';
import { Genre } from '../src/books/entities/genre.entity';
import { LoggerService } from '../src/common/services/logger.service';

describe('BooksService', () => {
  let service: BooksService;

  const mockBook = {
    id: 1,
    title: 'Test Book',
    authorId: 1,
    publisherId: 1,
    genreId: 1,
    price: 29.99,
    available: true,
    imageUrl: null,
    author: { id: 1, name: 'Test Author' },
    publisher: { id: 1, name: 'Test Publisher' },
    genre: { id: 1, name: 'Fiction' },
    toJSON: function () {
      return this;
    },
    update: jest.fn(),
    destroy: jest.fn(),
  };

  const mockTransaction = {
    commit: jest.fn(),
    rollback: jest.fn(),
  };

  const mockBookModel = {
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    findAll: jest.fn(),
    create: jest.fn(),
  };

  const mockAuthorModel = {
    findOrCreate: jest.fn(),
    findAll: jest.fn(),
  };

  const mockPublisherModel = {
    findOrCreate: jest.fn(),
    findAll: jest.fn(),
  };

  const mockGenreModel = {
    findOrCreate: jest.fn(),
    findAll: jest.fn(),
  };

  const mockSequelize = {
    transaction: jest.fn().mockResolvedValue(mockTransaction),
  };

  const mockLoggerService = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    audit: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        { provide: getModelToken(Book), useValue: mockBookModel },
        { provide: getModelToken(Author), useValue: mockAuthorModel },
        { provide: getModelToken(Publisher), useValue: mockPublisherModel },
        { provide: getModelToken(Genre), useValue: mockGenreModel },
        { provide: Sequelize, useValue: mockSequelize },
        { provide: LoggerService, useValue: mockLoggerService },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);

    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return paginated books', async () => {
      const mockRows = [mockBook];
      mockBookModel.findAndCountAll.mockResolvedValue({
        count: 1,
        rows: mockRows,
      });

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result).toEqual({
        data: mockRows,
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      });
    });

    it('should filter by search term', async () => {
      mockBookModel.findAndCountAll.mockResolvedValue({
        count: 0,
        rows: [],
      });

      await service.findAll({ search: 'test', page: 1, limit: 10 });

      expect(mockBookModel.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            title: expect.any(Object),
          }),
        }),
      );
    });

    it('should filter by availability', async () => {
      mockBookModel.findAndCountAll.mockResolvedValue({
        count: 0,
        rows: [],
      });

      await service.findAll({ available: true, page: 1, limit: 10 });

      expect(mockBookModel.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            available: true,
          }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a book by id', async () => {
      mockBookModel.findByPk.mockResolvedValue(mockBook);

      const result = await service.findOne(1);

      expect(result).toEqual(mockBook);
      expect(mockBookModel.findByPk).toHaveBeenCalledWith(1, expect.any(Object));
    });

    it('should throw NotFoundException when book not found', async () => {
      mockBookModel.findByPk.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a new book', async () => {
      const createBookDto = {
        title: 'New Book',
        authorName: 'New Author',
        publisherName: 'New Publisher',
        genreName: 'Fiction',
        price: 19.99,
        available: true,
      };

      mockAuthorModel.findOrCreate.mockResolvedValue([{ id: 1 }]);
      mockPublisherModel.findOrCreate.mockResolvedValue([{ id: 1 }]);
      mockGenreModel.findOrCreate.mockResolvedValue([{ id: 1 }]);
      mockBookModel.create.mockResolvedValue({ id: 1, ...createBookDto });
      mockBookModel.findByPk.mockResolvedValue(mockBook);

      const result = await service.create(createBookDto, 1);

      expect(result).toEqual(mockBook);
      expect(mockTransaction.commit).toHaveBeenCalled();
      expect(mockLoggerService.audit).toHaveBeenCalledWith(
        'CREATE',
        'Book',
        1,
        1,
        expect.any(Object),
      );
    });

    it('should rollback transaction on error', async () => {
      const createBookDto = {
        title: 'New Book',
        authorName: 'New Author',
        publisherName: 'New Publisher',
        genreName: 'Fiction',
        price: 19.99,
      };

      mockAuthorModel.findOrCreate.mockRejectedValue(new Error('DB Error'));

      await expect(service.create(createBookDto, 1)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockTransaction.rollback).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a book', async () => {
      const updateBookDto = { title: 'Updated Title' };

      mockBookModel.findByPk
        .mockResolvedValueOnce(mockBook)
        .mockResolvedValueOnce(mockBook);
      mockBook.update.mockResolvedValue(mockBook);

      const result = await service.update(1, updateBookDto, 1);

      expect(result).toEqual(mockBook);
      expect(mockTransaction.commit).toHaveBeenCalled();
      expect(mockLoggerService.audit).toHaveBeenCalledWith(
        'UPDATE',
        'Book',
        1,
        1,
        expect.any(Object),
      );
    });

    it('should throw NotFoundException when book not found', async () => {
      mockBookModel.findByPk.mockResolvedValue(null);

      await expect(service.update(999, { title: 'Test' }, 1)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should soft delete a book', async () => {
      mockBookModel.findByPk.mockResolvedValue(mockBook);
      mockBook.destroy.mockResolvedValue(undefined);

      await service.remove(1, 1);

      expect(mockBook.destroy).toHaveBeenCalled();
      expect(mockTransaction.commit).toHaveBeenCalled();
      expect(mockLoggerService.audit).toHaveBeenCalledWith(
        'DELETE',
        'Book',
        1,
        1,
        expect.any(Object),
      );
    });

    it('should throw NotFoundException when book not found', async () => {
      mockBookModel.findByPk.mockResolvedValue(null);

      await expect(service.remove(999, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getFilters', () => {
    it('should return all available filters', async () => {
      const mockAuthors = [{ id: 1, name: 'Author 1' }];
      const mockPublishers = [{ id: 1, name: 'Publisher 1' }];
      const mockGenres = [{ id: 1, name: 'Genre 1' }];

      mockAuthorModel.findAll.mockResolvedValue(mockAuthors);
      mockPublisherModel.findAll.mockResolvedValue(mockPublishers);
      mockGenreModel.findAll.mockResolvedValue(mockGenres);

      const result = await service.getFilters();

      expect(result).toEqual({
        authors: mockAuthors,
        publishers: mockPublishers,
        genres: mockGenres,
      });
    });
  });

  describe('exportToCsv', () => {
    it('should export books to CSV format', async () => {
      const mockBooksForExport = [
        {
          id: 1,
          title: 'Test Book',
          price: 29.99,
          available: true,
          imageUrl: '/image.jpg',
          createdAt: new Date('2024-01-01'),
          author: { name: 'Test Author' },
          publisher: { name: 'Test Publisher' },
          genre: { name: 'Fiction' },
          toJSON: function () {
            return {
              id: this.id,
              title: this.title,
              price: this.price,
              available: this.available,
              imageUrl: this.imageUrl,
              createdAt: this.createdAt,
              author: this.author,
              publisher: this.publisher,
              genre: this.genre,
            };
          },
        },
      ];

      mockBookModel.findAll.mockResolvedValue(mockBooksForExport);

      const result = await service.exportToCsv();

      expect(typeof result).toBe('string');
      expect(result).toContain('ID');
      expect(result).toContain('Test Book');
      expect(mockLoggerService.audit).toHaveBeenCalledWith(
        'EXPORT_CSV',
        'Book',
        'all',
        undefined,
        expect.any(Object),
      );
    });

    it('should handle empty books list for export', async () => {
      mockBookModel.findAll.mockResolvedValue([]);

      const result = await service.exportToCsv();

      expect(typeof result).toBe('string');
      expect(mockLoggerService.audit).toHaveBeenCalled();
    });
  });

  describe('findAll with sorting', () => {
    it('should sort by title ascending', async () => {
      mockBookModel.findAndCountAll.mockResolvedValue({
        count: 0,
        rows: [],
      });

      await service.findAll({ sortBy: 'title', sortOrder: 'ASC', page: 1, limit: 10 });

      expect(mockBookModel.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          order: [['title', 'ASC']],
        }),
      );
    });

    it('should sort by price descending', async () => {
      mockBookModel.findAndCountAll.mockResolvedValue({
        count: 0,
        rows: [],
      });

      await service.findAll({ sortBy: 'price', sortOrder: 'DESC', page: 1, limit: 10 });

      expect(mockBookModel.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          order: [['price', 'DESC']],
        }),
      );
    });
  });

  describe('findAll with filters', () => {
    it('should filter by genre name', async () => {
      mockBookModel.findAndCountAll.mockResolvedValue({
        count: 0,
        rows: [],
      });

      await service.findAll({ genre: 'Fiction', page: 1, limit: 10 });

      expect(mockBookModel.findAndCountAll).toHaveBeenCalled();
    });

    it('should filter by author name', async () => {
      mockBookModel.findAndCountAll.mockResolvedValue({
        count: 0,
        rows: [],
      });

      await service.findAll({ author: 'Test Author', page: 1, limit: 10 });

      expect(mockBookModel.findAndCountAll).toHaveBeenCalled();
    });

    it('should filter by publisher name', async () => {
      mockBookModel.findAndCountAll.mockResolvedValue({
        count: 0,
        rows: [],
      });

      await service.findAll({ publisher: 'Test Publisher', page: 1, limit: 10 });

      expect(mockBookModel.findAndCountAll).toHaveBeenCalled();
    });

    it('should handle multiple filters together', async () => {
      mockBookModel.findAndCountAll.mockResolvedValue({
        count: 0,
        rows: [],
      });

      await service.findAll({
        search: 'test',
        genre: 'Fiction',
        available: true,
        page: 1,
        limit: 10,
      });

      expect(mockBookModel.findAndCountAll).toHaveBeenCalled();
    });
  });

  describe('update with relationships', () => {
    it('should update book with new author', async () => {
      const updateBookDto = { authorName: 'New Author' };

      mockBookModel.findByPk
        .mockResolvedValueOnce(mockBook)
        .mockResolvedValueOnce(mockBook);
      mockAuthorModel.findOrCreate.mockResolvedValue([{ id: 2 }]);
      mockBook.update.mockResolvedValue(mockBook);

      const result = await service.update(1, updateBookDto, 1);

      expect(result).toEqual(mockBook);
      expect(mockAuthorModel.findOrCreate).toHaveBeenCalled();
    });

    it('should update book with new genre', async () => {
      const updateBookDto = { genreName: 'New Genre' };

      mockBookModel.findByPk
        .mockResolvedValueOnce(mockBook)
        .mockResolvedValueOnce(mockBook);
      mockGenreModel.findOrCreate.mockResolvedValue([{ id: 2 }]);
      mockBook.update.mockResolvedValue(mockBook);

      const result = await service.update(1, updateBookDto, 1);

      expect(result).toEqual(mockBook);
      expect(mockGenreModel.findOrCreate).toHaveBeenCalled();
    });

    it('should update book with new publisher', async () => {
      const updateBookDto = { publisherName: 'New Publisher' };

      mockBookModel.findByPk
        .mockResolvedValueOnce(mockBook)
        .mockResolvedValueOnce(mockBook);
      mockPublisherModel.findOrCreate.mockResolvedValue([{ id: 2 }]);
      mockBook.update.mockResolvedValue(mockBook);

      const result = await service.update(1, updateBookDto, 1);

      expect(result).toEqual(mockBook);
      expect(mockPublisherModel.findOrCreate).toHaveBeenCalled();
    });

    it('should rollback transaction on update error', async () => {
      const updateBookDto = { title: 'Updated Title' };

      mockBookModel.findByPk.mockResolvedValueOnce(mockBook);
      mockBook.update.mockRejectedValue(new Error('DB Error'));

      await expect(service.update(1, updateBookDto, 1)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockTransaction.rollback).toHaveBeenCalled();
    });
  });

  describe('remove with transaction', () => {
    it('should rollback transaction on delete error', async () => {
      mockBookModel.findByPk.mockResolvedValue(mockBook);
      mockBook.destroy.mockRejectedValue(new Error('DB Error'));

      await expect(service.remove(1, 1)).rejects.toThrow(BadRequestException);
      expect(mockTransaction.rollback).toHaveBeenCalled();
    });
  });
});
