import { ApiProperty } from '@nestjs/swagger';

export class SpecialistResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  nome_completo: string;

  @ApiProperty({ required: false })
  foto?: string;

  @ApiProperty()
  especialidade: string;

  @ApiProperty()
  numero_conselho: string;

  @ApiProperty()
  biografia: string;

  @ApiProperty()
  email: string;
}

export class PaginationMetaDto {
  @ApiProperty({ example: 45, description: 'Total de registros' })
  total: number;

  @ApiProperty({ example: 1, description: 'Página atual' })
  page: number;

  @ApiProperty({ example: 10, description: 'Itens por página' })
  limit: number;

  @ApiProperty({ example: 5, description: 'Total de páginas' })
  totalPages: number;
}

export class PaginatedSpecialistResponseDto {
  @ApiProperty({ type: [SpecialistResponseDto] })
  data: SpecialistResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  pagination: PaginationMetaDto;
}
