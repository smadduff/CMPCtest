import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsBoolean,
  IsOptional,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateBookDto {
  @ApiProperty({ example: 'Don Quijote de la Mancha', maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiProperty({ example: 'Miguel de Cervantes', description: 'Author name' })
  @IsString()
  @IsNotEmpty()
  authorName: string;

  @ApiProperty({ example: 'Editorial Planeta', description: 'Publisher name' })
  @IsString()
  @IsNotEmpty()
  publisherName: string;

  @ApiProperty({ example: 'Novela', description: 'Genre name' })
  @IsString()
  @IsNotEmpty()
  genreName: string;

  @ApiProperty({ example: 29.99, minimum: 0 })
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  available?: boolean;

  @ApiPropertyOptional({ example: '/uploads/book-image.jpg' })
  @IsString()
  @IsOptional()
  imageUrl?: string;
}
