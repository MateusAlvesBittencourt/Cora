import { UserType } from '../user/enum/user-type-enum';
import {
  CreateUserDto,
  UserResponseDto,
  CreateChildDto,
  CreateSpecialistProfileDto,
  UpdateSpecialistProfileDto,
} from '../user/dtos/user.dto';

export const mockChild: CreateChildDto = {
  name: 'João Silva',
  birth_date: new Date('2018-05-15'),
  age_group: '6-8 anos',
};

export const mockSpecialistProfile: CreateSpecialistProfileDto = {
  specialty: 'Psicologia Infantil',
  description:
    'Especialista em desenvolvimento infantil com 10 anos de experiência',
  council_number: 'CRP 12345',
};

export const mockSpecialistProfiles: UpdateSpecialistProfileDto = {
  specialty: 'Psicologia Infantil',
  biography:
    'Especialista em desenvolvimento infantil com 10 anos de experiência',
  council_number: 'CRP 12345',
  nome_completo: '',
  foto: '',
};

export const mockCreateUserDto: CreateUserDto = {
  name: 'Enzo',
  email: 'enzo@example.com',
  password: '123@password',
  user_type: UserType.PARENT,
  profile_picture: 'https://example.com/profile.jpg',
  children: [mockChild],
};

export const mockDbUserParent = {
  user_id: 'u123',
  name: 'Enzo',
  email: 'enzo@example.com',
  password: 'hashedpassword',
  user_type: 'parent',
  profile_picture: 'https://example.com/profile.jpg',
  creation_date: new Date('2024-01-01'),
  deletedAt: null,

  children: [],
  replies: [],
  questions: [],
  modules: [],
  profile: null,
};

export const mockDbUserSpecialist = {
  user_id: 'u456',
  name: 'Dra. Ana',
  email: 'ana@example.com',
  password: 'hashed',
  user_type: 'specialist',
  profile_picture: 'https://example.com/ana.jpg',
  creation_date: new Date(),
  deletedAt: null,

  children: [],
  replies: [],
  questions: [],
  modules: [],
  profile: {
    specialist_id: 'u456',
    specialty: 'Psicologia',
    description: '10 anos de experiência',
    council_number: 'CRP 1234',
  },
};

export const mockUserResponse: UserResponseDto = {
  user_id: 'u123',
  name: 'Enzo',
  email: 'enzo@example.com',
  user_type: 'parent',
  profile_picture: 'https://example.com/profile.jpg',
  children: [
    {
      child_id: 'c1',
      name: 'João Silva',
      birth_date: new Date('2018-05-15'),
      age_group: '6-8 anos',
      parent_id: 'u123',
    },
  ],
  specialist_profile: null,
};

export const mockSpecialistResponse: UserResponseDto = {
  user_id: 'u456',
  name: 'Dra. Ana Souza',
  email: 'ana.souza@example.com',
  user_type: 'specialist',
  profile_picture: 'https://example.com/ana.jpg',
  children: [],
  specialist_profile: {
    specialist_id: 'sp1',
    specialty: 'Psicologia Infantil',
    description: 'Atendimento especializado para crianças de 6 a 12 anos',
    council_number: 'CRP 12345',
  },
};
