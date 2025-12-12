import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Book } from './entities/book.entity';
import { Author } from './entities/author.entity';
import { Publisher } from './entities/publisher.entity';
import { Genre } from './entities/genre.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import { LoggerService } from '../common/services/logger.service';

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

@Injectable()
export class BooksService {
  constructor(
    @InjectModel(Book)
    private readonly bookModel: typeof Book,
    @InjectModel(Author)
    private readonly authorModel: typeof Author,
    @InjectModel(Publisher)
    private readonly publisherModel: typeof Publisher,
    @InjectModel(Genre)
    private readonly genreModel: typeof Genre,
    private readonly sequelize: Sequelize,
    private readonly logger: LoggerService,
  ) {}

  async findAll(query: QueryBooksDto): Promise<PaginatedResult<Book>> {
    const {
      search,
      genre,
      publisher,
      author,
      available,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: Record<string, unknown> = {};
    const includeWhere: {
      author?: Record<string, unknown>;
      publisher?: Record<string, unknown>;
      genre?: Record<string, unknown>;
    } = {};

    if (search) {
      where.title = { [Op.iLike]: `%${search}%` };
    }

    if (available !== undefined) {
      where.available = available;
    }

    if (author) {
      includeWhere.author = { name: { [Op.iLike]: `%${author}%` } };
    }

    if (publisher) {
      includeWhere.publisher = { name: { [Op.iLike]: `%${publisher}%` } };
    }

    if (genre) {
      includeWhere.genre = { name: { [Op.iLike]: `%${genre}%` } };
    }

    const offset = (page - 1) * limit;

    let order: [string, string][] | [[{ model: typeof Author | typeof Publisher | typeof Genre; as: string }, string, string]] = [];

    if (['author', 'publisher', 'genre'].includes(sortBy)) {
      const modelMap = {
        author: { model: Author, as: 'author' },
        publisher: { model: Publisher, as: 'publisher' },
        genre: { model: Genre, as: 'genre' },
      };
      const modelInfo = modelMap[sortBy as keyof typeof modelMap];
      order = [[{ model: modelInfo.model, as: modelInfo.as }, 'name', sortOrder]] as unknown as typeof order;
    } else {
      order = [[sortBy, sortOrder]];
    }

    const { count, rows } = await this.bookModel.findAndCountAll({
      where,
      include: [
        {
          model: Author,
          as: 'author',
          where: includeWhere.author,
          required: !!includeWhere.author,
        },
        {
          model: Publisher,
          as: 'publisher',
          where: includeWhere.publisher,
          required: !!includeWhere.publisher,
        },
        {
          model: Genre,
          as: 'genre',
          where: includeWhere.genre,
          required: !!includeWhere.genre,
        },
      ],
      order,
      limit,
      offset,
      distinct: true,
    });

    return {
      data: rows,
      meta: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.bookModel.findByPk(id, {
      include: [
        { model: Author, as: 'author' },
        { model: Publisher, as: 'publisher' },
        { model: Genre, as: 'genre' },
      ],
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return book;
  }

  async create(createBookDto: CreateBookDto, userId?: number): Promise<Book> {
    const transaction = await this.sequelize.transaction();

    try {
      const { authorName, publisherName, genreName, ...bookData } = createBookDto;

      const [author] = await this.authorModel.findOrCreate({
        where: { name: authorName },
        defaults: { name: authorName },
        transaction,
      });

      const [publisher] = await this.publisherModel.findOrCreate({
        where: { name: publisherName },
        defaults: { name: publisherName },
        transaction,
      });

      const [genre] = await this.genreModel.findOrCreate({
        where: { name: genreName },
        defaults: { name: genreName },
        transaction,
      });

      const book = await this.bookModel.create(
        {
          ...bookData,
          authorId: author.id,
          publisherId: publisher.id,
          genreId: genre.id,
        },
        { transaction },
      );

      await transaction.commit();

      this.logger.audit('CREATE', 'Book', book.id, userId, {
        title: book.title,
      });

      return this.findOne(book.id);
    } catch (error) {
      await transaction.rollback();
      this.logger.error(
        `Failed to create book: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined,
        'BooksService',
      );
      throw new BadRequestException('Failed to create book');
    }
  }

  async update(
    id: number,
    updateBookDto: UpdateBookDto,
    userId?: number,
  ): Promise<Book> {
    const transaction = await this.sequelize.transaction();

    try {
      const book = await this.bookModel.findByPk(id, { transaction });

      if (!book) {
        await transaction.rollback();
        throw new NotFoundException(`Book with ID ${id} not found`);
      }

      const { authorName, publisherName, genreName, ...bookData } = updateBookDto;
      const updateData: Partial<Book> = { ...bookData } as Partial<Book>;

      if (authorName) {
        const [author] = await this.authorModel.findOrCreate({
          where: { name: authorName },
          defaults: { name: authorName },
          transaction,
        });
        updateData.authorId = author.id;
      }

      if (publisherName) {
        const [publisher] = await this.publisherModel.findOrCreate({
          where: { name: publisherName },
          defaults: { name: publisherName },
          transaction,
        });
        updateData.publisherId = publisher.id;
      }

      if (genreName) {
        const [genre] = await this.genreModel.findOrCreate({
          where: { name: genreName },
          defaults: { name: genreName },
          transaction,
        });
        updateData.genreId = genre.id;
      }

      await book.update(updateData, { transaction });
      await transaction.commit();

      this.logger.audit('UPDATE', 'Book', id, userId, {
        updatedFields: Object.keys(updateBookDto),
      });

      return this.findOne(id);
    } catch (error) {
      await transaction.rollback();
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Failed to update book: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined,
        'BooksService',
      );
      throw new BadRequestException('Failed to update book');
    }
  }

  async remove(id: number, userId?: number): Promise<void> {
    const transaction = await this.sequelize.transaction();

    try {
      const book = await this.bookModel.findByPk(id, { transaction });

      if (!book) {
        await transaction.rollback();
        throw new NotFoundException(`Book with ID ${id} not found`);
      }

      await book.destroy({ transaction });
      await transaction.commit();

      this.logger.audit('DELETE', 'Book', id, userId, {
        title: book.title,
      });
    } catch (error) {
      await transaction.rollback();
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Failed to delete book: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined,
        'BooksService',
      );
      throw new BadRequestException('Failed to delete book');
    }
  }

  async exportToCsv(): Promise<string> {
    const books = await this.bookModel.findAll({
      include: [
        { model: Author, as: 'author' },
        { model: Publisher, as: 'publisher' },
        { model: Genre, as: 'genre' },
      ],
    });

    const { Parser } = await import('json2csv');

    const fields = [
      { label: 'ID', value: 'id' },
      { label: 'Título', value: 'title' },
      { label: 'Autor', value: 'author.name' },
      { label: 'Editorial', value: 'publisher.name' },
      { label: 'Género', value: 'genre.name' },
      { label: 'Precio', value: 'price' },
      { label: 'Disponible', value: (row: Book) => row.available ? 'Sí' : 'No' },
      { label: 'Imagen', value: 'imageUrl' },
      { label: 'Fecha de creación', value: 'createdAt' },
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(books.map((b) => b.toJSON()));

    this.logger.audit('EXPORT_CSV', 'Book', 'all', undefined, {
      count: books.length,
    });

    return csv;
  }

  async getFilters(): Promise<{
    authors: Author[];
    publishers: Publisher[];
    genres: Genre[];
  }> {
    const [authors, publishers, genres] = await Promise.all([
      this.authorModel.findAll({ order: [['name', 'ASC']] }),
      this.publisherModel.findAll({ order: [['name', 'ASC']] }),
      this.genreModel.findAll({ order: [['name', 'ASC']] }),
    ]);

    return { authors, publishers, genres };
  }
}
