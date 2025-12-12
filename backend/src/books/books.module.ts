import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BooksService } from './books.service';
import { BooksController } from './books.controller';
import { Book } from './entities/book.entity';
import { Author } from './entities/author.entity';
import { Publisher } from './entities/publisher.entity';
import { Genre } from './entities/genre.entity';

@Module({
  imports: [SequelizeModule.forFeature([Book, Author, Publisher, Genre])],
  providers: [BooksService],
  controllers: [BooksController],
  exports: [BooksService],
})
export class BooksModule {}
