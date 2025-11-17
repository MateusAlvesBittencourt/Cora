// dto/content-create.dto.ts
import { IsOptional, IsString } from 'class-validator';

export class ContentCreateDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  text?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsString()
  video_link?: string;

  @IsString()
  template!: string;

  @IsString()
  variant!: string;

  @IsString()
  block_id: string;
}
