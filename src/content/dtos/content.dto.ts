import { IsString } from 'class-validator';

export class ContentResponseDto {
  @IsString()
  title?: string;

  @IsString()
  text?: string;

  @IsString()
  image?: string;

  @IsString()
  video_link?: string;

  @IsString()
  template!: string;

  @IsString()
  variant!: string;

  @IsString()
  block_id: string;
}
