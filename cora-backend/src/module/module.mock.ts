import { Module } from '@prisma/client';
import {
  ModuleCardResponseDto,
  ModuleFullResponseDto,
} from './dtos/module.dto';
import { mockContentResponseDto } from '../content/content.mock';

export const mockModule: Module = {
  module_id: 'test-module-id',
  title: 'Module Title',
  synopsis: 'This is a test module synopsis.',
  thumbnail: 'image.jpg',
  age_group: ['5-7'],
  views: 4,
  creation_date: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-02T00:00:00.000Z'),
  user_id: '',
  deletedAt: null,
};

export const mockModule2: Module = {
  module_id: 'test-module-id-2',
  title: 'Module Title 2',
  synopsis: 'This is another test module synopsis.',
  thumbnail: 'another-image.jpg',
  age_group: ['8-10'],
  views: 2,
  creation_date: new Date('2024-01-03T00:00:00.000Z'),
  updatedAt: new Date('2024-01-04T00:00:00.000Z'),
  user_id: '',
  deletedAt: null,
};

export const mockCreateModuleDto: ModuleCardResponseDto = {
  module_id: 'test-module-id',
  title: 'Module Title',
  synopsis: 'This is a test module synopsis.',
  thumbnail: 'image.jpg',
  age_group: ['5-7'],
};

export const mockModuleResponseDto: ModuleFullResponseDto = {
  module_id: 'test-module-id',
  title: 'Module Title',
  synopsis: 'This is a test module synopsis.',
  thumbnail: 'image.jpg',
  age_group: ['5-7'],
  contents: [mockContentResponseDto],
};

export const mockModuleResponseNoContentsDto: ModuleFullResponseDto = {
  module_id: 'test-module-id',
  title: 'Module Title',
  synopsis: 'This is a test module synopsis.',
  thumbnail: 'image.jpg',
  age_group: ['5-7'],
  contents: [],
};

export const mockModuleCardResponseDto: ModuleCardResponseDto = {
  module_id: 'test-module-id',
  title: 'Module Title',
  synopsis: 'This is a test module synopsis.',
  thumbnail: 'image.jpg',
  age_group: ['5-7'],
};

export const mockModulesCardResponseDto: ModuleCardResponseDto[] = [
  {
    module_id: 'test-module-id',
    title: 'Module Title',
    synopsis: 'This is a test module synopsis.',
    thumbnail: 'image.jpg',
    age_group: ['5-7'],
  },
  {
    module_id: 'test-module-id-2',
    title: 'Module Title 2',
    synopsis: 'This is another test module synopsis.',
    thumbnail: 'another-image.jpg',
    age_group: ['8-10'],
  },
];
