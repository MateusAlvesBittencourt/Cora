import {
  IsOptional,
  IsIn,
  IsArray,
  IsString,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { Question } from '@prisma/client';

export class GetForumPostsDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['all', 'recent', 'mine'])
  filter?: 'all' | 'recent' | 'mine';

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

  @IsOptional()
  @IsIn(['date', 'title'])
  orderBy?: 'date' | 'title';

  @IsOptional()
  @IsString()
  cursor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(30)
  take?: number;
}

export class ForumPostsResponse {
  data: Question[];
  nextCursor: string | null;
}
