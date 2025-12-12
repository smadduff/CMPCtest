import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  DeletedAt,
  ForeignKey,
  BelongsTo,
  Index,
} from 'sequelize-typescript';
import { Author } from './author.entity';
import { Publisher } from './publisher.entity';
import { Genre } from './genre.entity';

@Table({
  tableName: 'books',
  paranoid: true,
  indexes: [
    { fields: ['authorId'] },
    { fields: ['publisherId'] },
    { fields: ['genreId'] },
    { fields: ['available'] },
    { fields: ['title'] },
    { fields: ['price'] },
  ],
})
export class Book extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  title: string;

  @ForeignKey(() => Author)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  authorId: number;

  @BelongsTo(() => Author)
  author: Author;

  @ForeignKey(() => Publisher)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  publisherId: number;

  @BelongsTo(() => Publisher)
  publisher: Publisher;

  @ForeignKey(() => Genre)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  genreId: number;

  @BelongsTo(() => Genre)
  genre: Genre;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  price: number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  available: boolean;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
  })
  imageUrl: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @DeletedAt
  deletedAt: Date;
}
