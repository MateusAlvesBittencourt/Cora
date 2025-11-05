import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsDateString,
  IsOptional,
  IsUUID,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';

export class ChildInputDto {
  @ApiPropertyOptional({
    description: 'ID do filho (se vazio, será criado um novo)',
    example: 'uuid-do-filho',
  })
  @IsOptional()
  @IsUUID()
  child_id?: string;

  @ApiProperty({
    description: 'Nome completo do filho',
    example: 'João Silva',
  })
  @IsString()
  @IsOptional()
  name: string;

  @ApiProperty({
    description: 'Data de nascimento no formato YYYY-MM-DD',
    example: '2020-05-15',
  })
  @IsDateString()
  birth_date: string;

  @ApiProperty({
    description: 'Faixa etária',
    example: '5-7',
  })
  @IsString()
  age_group: string;
}

export class UpdateChildrenDto {
  @ApiProperty({
    description: 'Lista de filhos a atualizar/criar',
    type: [ChildInputDto],
  })
  @ValidateNested({ each: true })
  @Type(() => ChildInputDto)
  @ArrayMinSize(0)
  children: ChildInputDto[];
}

export class ChildResponseDto {
  @ApiProperty()
  child_id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  birth_date: string;

  @ApiProperty()
  age_group: string;
}
