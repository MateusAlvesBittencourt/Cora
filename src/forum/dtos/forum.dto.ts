import {
  IsOptional,
  IsIn,
  IsArray,
  IsString,
  IsInt,
  Min,
  IsNotEmpty,
  IsBoolean,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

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
  take?: number;
}

export class CreateReplyDto {
  @IsString()
  @IsNotEmpty()
  text: string;

  @IsBoolean()
  @IsOptional()
  is_anonymous?: boolean;
}
