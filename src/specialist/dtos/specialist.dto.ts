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
}
