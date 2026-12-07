import {
  IsNotEmpty,
  IsString,
  IsBoolean,
  MaxLength,
  MinLength,
  IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuestionDto {
  @ApiProperty({
    description: 'Título da pergunta',
    example: 'Como lidar com ansiedade?',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Conteúdo da pergunta',
    example: 'Tenho sentido muita ansiedade ultimamente...',
    minLength: 16,
    maxLength: 4096,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(16)
  @MaxLength(4096)
  text: string;

  @ApiProperty({
    description: 'Palavras-chave relacionadas à pergunta',
    example: ['ansiedade', 'saúde mental', 'apoio'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  keywords: string[];

  @ApiProperty({
    description: 'Se a pergunta é anônima',
    example: false,
  })
  @IsBoolean()
  @IsNotEmpty()
  is_anonymous: boolean;
}

export class QuestionResponseDto {
  @ApiProperty({ description: 'ID da pergunta' })
  question_id: string;

  @ApiProperty({ description: 'Título da pergunta' })
  title: string;

  @ApiProperty({ description: 'Conteúdo da pergunta' })
  text: string;

  @ApiProperty({ description: 'Data de criação' })
  creation_date: Date;

  @ApiProperty({ description: 'Palavras-chave', type: [String] })
  keywords: string[];

  @ApiProperty({ description: 'Se é anônimo' })
  is_anonymous: boolean;

  @ApiProperty({ description: 'ID do usuário' })
  user_id: string;
}
