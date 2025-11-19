import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  IsUUID,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { UserType } from '../enum/user-type-enum';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const MAX_NAME_LENGTH = 100;

export class SpecialistResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  nome_completo: string;

  @ApiProperty()
  foto: string;

  @ApiProperty()
  especialidade: string;

  @ApiProperty()
  numero_conselho: string;

  @ApiProperty()
  biografia: string;
}

export class CreateChildDto {
  @ApiProperty({
    example: 'João Silva',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: '2018-05-15',
  })
  @IsDateString()
  @IsNotEmpty()
  birth_date: Date;

  @ApiProperty({
    example: '6-8 anos',
  })
  @IsString()
  @IsNotEmpty()
  age_group: string;
}

export class CreateSpecialistProfileDto {
  @ApiProperty({
    example: 'Psicologia Infantil',
  })
  @IsString()
  @IsNotEmpty()
  specialty: string;

  @ApiProperty({
    example:
      'Especialista em desenvolvimento infantil com 10 anos de experiência',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    example: 'CRP 12345',
  })
  @IsString()
  @IsNotEmpty()
  council_number: string;
}

export class CreateUserDto {
  @ApiProperty({
    example: 'enzo',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'enzo@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: '123@password',
  })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    example: 'parent',
    enum: UserType,
    enumName: 'UserType',
  })
  @IsEnum(UserType, {
    message: 'user_type deve ser: admin, parent ou specialist',
  })
  @IsNotEmpty()
  user_type: UserType;

  @ApiProperty({
    example: 'https://example.com/profile.jpg',
  })
  @IsString()
  @IsOptional()
  profile_picture?: string;

  @ApiProperty({
    type: [CreateChildDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateChildDto)
  @IsOptional()
  children?: CreateChildDto[];

  @ApiProperty({
    type: CreateSpecialistProfileDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => CreateSpecialistProfileDto)
  @IsOptional()
  specialist_profile?: CreateSpecialistProfileDto;
}

export class ChildrenResponseDto {
  child_id: string;
  name: string;
  birth_date: Date;
  age_group: string;
  parent_id: string;
}

export class UserResponseDto {
  user_id: string;
  name: string;
  email: string;
  user_type: string;
  profile_picture?: string;
  children?: ChildrenResponseDto[];
  specialist_profile?: SpecialistProfileResponseDto | null;
}

export class SpecialistProfileResponseDto {
  specialist_id: string;
  specialty: string;
  description: string;
  council_number: string;
}

export class UpdateSpecialistProfileDto {
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  full_name?: string;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  specialty?: string;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  council_number?: string;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  biography?: string;

  @IsString()
  @IsOptional()
  photo?: string;
  nome_completo: string;
  foto: string;
}

export class UpdateUserDto {
  @ApiPropertyOptional({
    description: 'Nome completo do usuário',
    example: 'João Silva',
  })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_NAME_LENGTH)
  name?: string;

  @ApiPropertyOptional({
    description: 'Email do usuário',
    example: 'joao.silva@example.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'URL da foto de perfil do usuário',
    example: 'https://example.com/profile.jpg',
  })
  @IsOptional()
  @IsString()
  profile_picture?: string;
}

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
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Data de nascimento no formato YYYY-MM-DD',
    example: '2020-05-15',
  })
  @IsDateString()
  @IsNotEmpty()
  birth_date: string;

  @ApiProperty({
    description: 'Faixa etária',
    example: '5-7',
  })
  @IsString()
  @IsNotEmpty()
  age_group: string;
}

export class UpdateChildrenDto {
  @ApiProperty({
    description: 'Lista de filhos a atualizar/criar',
    type: [ChildInputDto],
  })
  @IsArray()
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

export class SpecialistUserResponseDto {
  @ApiProperty()
  user_id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  user_type: string;

  @ApiPropertyOptional()
  profile_picture?: string;

  @ApiProperty()
  specialist_profile: SpecialistProfileResponseDto;
}
