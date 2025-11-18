import {
  IsOptional,
  IsIn,
  IsArray,
  IsString,
  IsInt,
  Min,
  IsNotEmpty,
  IsBoolean,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Question } from '@prisma/client';

const MIN_TAKE = 1;
const MAX_TAKE = 30;

export class GetForumPostsDto {
  @ApiPropertyOptional({ description: 'Busca por título ou texto' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: ['all', 'recent', 'mine'],
    description: 'Filtro de posts',
  })
  @IsOptional()
  @IsIn(['all', 'recent', 'mine'])
  filter?: 'all' | 'recent' | 'mine';

  @ApiPropertyOptional({
    type: [String],
    description: 'Keywords separadas por vírgula',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((v) => v.trim());
    }
    return value as string[];
  })
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @ApiPropertyOptional({ enum: ['date', 'title'], description: 'Ordenação' })
  @IsOptional()
  @IsIn(['date', 'title'])
  orderBy?: 'date' | 'title';

  @ApiPropertyOptional({ description: 'Cursor para paginação' })
  @IsOptional()
  @IsString()
  cursor?: string;

  @ApiPropertyOptional({
    minimum: MIN_TAKE,
    maximum: MAX_TAKE,
    description: 'Quantidade de itens por página',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(MIN_TAKE)
  @Max(MAX_TAKE)
  take?: number;
}

export class CreateReplyDto {
  @ApiProperty({
    description: 'Reply text',
    example: 'Esta é uma resposta ao post.',
  })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({
    description: 'Indicates if the reply is anonymous',
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  is_anonymous?: boolean;
}

export class ForumPostsResponse {
  data: Question[];
  nextCursor: string | null;
}

export class NotFoundResponseDto {
  @ApiProperty({
    description: 'Mensagem de erro',
    example: 'Publicação não encontrada.',
  })
  message: string;

  @ApiProperty({
    description: 'Código de status HTTP',
    example: 404,
  })
  statusCode: number;
}

class AuthorDto {
  @ApiProperty()
  name: string;

  @ApiProperty({ nullable: true })
  avatar: string | null;
}

class ReplyDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  content: string;

  @ApiProperty()
  created_at: Date;

  @ApiProperty({ type: AuthorDto })
  author: AuthorDto;
}

export class GetPostByIdResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  body: string;

  @ApiProperty({ type: [String] })
  tags: string[];

  @ApiProperty()
  created_at: Date;

  @ApiProperty()
  is_anonymous: boolean;

  @ApiProperty({ type: AuthorDto })
  author: AuthorDto;

  @ApiProperty({ type: [ReplyDto] })
  replies: ReplyDto[];
}
