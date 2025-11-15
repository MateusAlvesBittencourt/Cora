import { Test, TestingModule } from '@nestjs/testing';
import { ModuleService } from './module.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  mockModule,
  mockModule2,
  mockModuleCardResponseDto,
  mockModuleResponseDto,
  mockModuleResponseNoContentsDto,
  mockModulesCardResponseDto,
} from './module.mock';
import { mockContentResponseDto } from '../content/content.mock';

describe('ModuleService', () => {
  let service: ModuleService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
    },
    module: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    content: {
      findMany: jest.fn(),
      deleteMany: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn((cb: any) =>
      cb({
        module: {
          findUnique: mockPrismaService.module.findUnique,
          update: mockPrismaService.module.update,
        },
        content: {
          deleteMany: mockPrismaService.content.deleteMany,
          update: mockPrismaService.content.update,
          create: mockPrismaService.content.create,
        },
      }),
    ),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ModuleService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ModuleService>(ModuleService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create module with contents when user exists', async () => {
      const userId = 'user-1';

      mockPrismaService.user.findUnique.mockResolvedValue({ user_id: userId });

      const dto = {
        title: 'Title',
        synopsis: 'Synopsis',
        thumbnail: 'thumb.jpg',
        age_group: ['5-7'],
        contents: [
          {
            title: 'Block 1',
            text: 'Text',
            image: 'img.jpg',
            video_link: 'https://yt',
            template: 'TEXT',
            variant: 'left-image',
            block_id: 'block-1',
          },
        ],
      };

      const created = {
        module_id: 'mod-1',
        title: dto.title,
        synopsis: dto.synopsis,
        thumbnail: dto.thumbnail,
        age_group: dto.age_group,
        user_id: userId,
        contents: [
          {
            content_id: 'c-1',
            title: dto.contents![0].title,
            text: dto.contents![0].text,
            image: dto.contents![0].image,
            video_link: dto.contents![0].video_link,
            template: dto.contents![0].template,
            variant: dto.contents![0].variant,
            block_id: dto.contents![0].block_id,
            module_id: 'mod-1',
          },
        ],
      };

      mockPrismaService.module.create.mockResolvedValue(created);

      const result = await service.create(dto as any, userId);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { user_id: userId },
        select: { user_id: true },
      });

      expect(mockPrismaService.module.create).toHaveBeenCalledWith({
        data: {
          title: dto.title,
          synopsis: dto.synopsis,
          thumbnail: dto.thumbnail,
          age_group: dto.age_group,
          user_id: userId,
          contents: {
            create: [
              {
                title: dto.contents![0].title,
                text: dto.contents![0].text,
                image: dto.contents![0].image,
                video_link: dto.contents![0].video_link,
                template: dto.contents![0].template,
                variant: dto.contents![0].variant,
                block_id: dto.contents![0].block_id,
              },
            ],
          },
        },
        include: { contents: true },
      });

      expect(result).toEqual({
        module_id: created.module_id,
        title: created.title,
        synopsis: created.synopsis,
        thumbnail: created.thumbnail,
        age_group: created.age_group,
        contents: [
          {
            content_id: created.contents[0].content_id,
            title: created.contents[0].title,
            text: created.contents[0].text,
            image: created.contents[0].image,
            video_link: created.contents[0].video_link,
            template: created.contents[0].template,
            variant: created.contents[0].variant,
            block_id: created.contents[0].block_id,
          },
        ],
      });
    });

    it('should throw when user does not exist', async () => {
      const userId = 'user-1';
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.create(
          {
            title: 't',
            synopsis: 's',
            thumbnail: 'x',
            age_group: ['5-7'],
          } as any,
          userId,
        ),
      ).rejects.toThrow(`User with ID ${userId} does not exist`);
    });
  });

  describe('getModuleById', () => {
    it('should return a module with contents if it exists', async () => {
      const moduleId = 'test-module-id';
      mockPrismaService.module.findFirst.mockResolvedValue(mockModule);
      mockPrismaService.content.findMany.mockResolvedValue([
        mockContentResponseDto,
      ]);
      const result = await service.getModuleById(moduleId);
      expect(result).toEqual(mockModuleResponseDto);
    });

    it('should return a module with empty contents array when no contents exist', async () => {
      const moduleId = 'test-module-id';
      mockPrismaService.module.findFirst.mockResolvedValue(mockModule);
      mockPrismaService.content.findMany.mockResolvedValue([]);
      const result = await service.getModuleById(moduleId);
      expect(result).toEqual(mockModuleResponseNoContentsDto);
    });

    it('should throw when module does not exist', async () => {
      const moduleId = 'non-existent';
      mockPrismaService.module.findFirst.mockResolvedValue(null);
      await expect(service.getModuleById(moduleId)).rejects.toThrow(
        'Module not found',
      );
    });
  });

  describe('searchModuleByKeyword', () => {
    it('should return modules matching keyword without ageGroups', async () => {
      const keyword = 'criatividade';
      mockPrismaService.module.findMany.mockResolvedValue([
        {
          module_id: mockModule.module_id,
          title: mockModule.title,
          synopsis: mockModule.synopsis,
          thumbnail: mockModule.thumbnail,
          age_group: mockModule.age_group,
        },
      ]);
      const result = await service.searchModuleByKeyword(keyword);
      expect(result).toEqual([mockModuleCardResponseDto]);
      expect(mockPrismaService.module.findMany).toHaveBeenCalledWith({
        where: {
          deletedAt: null,
          OR: [
            { title: { contains: keyword, mode: 'insensitive' } },
            { synopsis: { contains: keyword, mode: 'insensitive' } },
          ],
        },
        select: {
          module_id: true,
          title: true,
          thumbnail: true,
          synopsis: true,
          age_group: true,
        },
      });
    });

    it('should apply ageGroups filter when provided', async () => {
      const keyword = 'criatividade';
      const ageGroups = ['5-7', '8-10'];
      mockPrismaService.module.findMany.mockResolvedValue([
        {
          module_id: mockModule.module_id,
          title: mockModule.title,
          synopsis: mockModule.synopsis,
          thumbnail: mockModule.thumbnail,
          age_group: mockModule.age_group,
        },
      ]);
      const result = await service.searchModuleByKeyword(keyword, ageGroups);
      expect(result).toEqual([mockModuleCardResponseDto]);
      expect(mockPrismaService.module.findMany).toHaveBeenCalledWith({
        where: {
          AND: [
            {
              deletedAt: null,
              OR: [
                { title: { contains: keyword, mode: 'insensitive' } },
                { synopsis: { contains: keyword, mode: 'insensitive' } },
              ],
            },
            { age_group: { hasSome: ageGroups } },
          ],
        },
        select: {
          module_id: true,
          title: true,
          thumbnail: true,
          synopsis: true,
          age_group: true,
        },
      });
    });
  });

  describe('getRecentModules', () => {
    it('should return recent modules filtered by ageGroups', async () => {
      const ageGroups = ['5-7', '8-10'];
      mockPrismaService.module.findMany.mockResolvedValue([
        mockModule,
        mockModule2,
      ]);
      const result = await service.getRecentModules(ageGroups);
      expect(result).toEqual(mockModulesCardResponseDto);
      expect(mockPrismaService.module.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null, age_group: { hasSome: ageGroups } },
        orderBy: { creation_date: 'desc' },
      });
    });

    it('should return recent modules without ageGroups filter', async () => {
      mockPrismaService.module.findMany.mockResolvedValue([
        mockModule,
        mockModule2,
      ]);
      const result = await service.getRecentModules();
      expect(result).toEqual(mockModulesCardResponseDto);
      expect(mockPrismaService.module.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { creation_date: 'desc' },
      });
    });

    it('should throw BadRequestException if no recent modules are found', async () => {
      mockPrismaService.module.findMany.mockResolvedValue([]);

      await expect(service.getRecentModules()).rejects.toThrow(
        'No recent modules found',
      );
      expect(mockPrismaService.module.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { creation_date: 'desc' },
      });
    });
  });

  describe('getPopularModules', () => {
    it('should return popular modules filtered by ageGroups', async () => {
      const ageGroups = ['5-7'];
      mockPrismaService.module.findMany.mockResolvedValue([mockModule]);
      const result = await service.getPopularModules(ageGroups);
      expect(result).toEqual([mockModuleCardResponseDto]);
      expect(mockPrismaService.module.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null, age_group: { hasSome: ageGroups } },
        orderBy: { views: 'desc' },
      });
    });

    it('should return popular modules without ageGroups filter', async () => {
      mockPrismaService.module.findMany.mockResolvedValue([
        mockModule,
        mockModule2,
      ]);
      const result = await service.getPopularModules();
      expect(result).toEqual(mockModulesCardResponseDto);
      expect(mockPrismaService.module.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { views: 'desc' },
      });
    });

    it('should throw BadRequestException if no popular modules are found', async () => {
      mockPrismaService.module.findMany.mockResolvedValue([]);

      await expect(service.getPopularModules()).rejects.toThrow(
        'No popular modules found',
      );
      expect(mockPrismaService.module.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { views: 'desc' },
      });
    });
  });

  describe('getRecommendedModules', () => {
    it('should return recommended modules', async () => {
      const mockRandomModules = [
        {
          module_id: '1',
          title: 'Module 1',
          synopsis: 'Synopsis 1',
          thumbnail: 'thumb1.jpg',
          age_group: ['5-7'],
        },
      ];

      (mockPrismaService.$queryRaw as jest.Mock).mockResolvedValue(
        mockRandomModules,
      );

      const result = await service.getRecommendedModules();

      expect(result).toEqual(mockRandomModules);
      expect(mockPrismaService.$queryRaw).toHaveBeenCalled();
    });

    it('should throw BadRequestException if no recommended modules are found', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue([]);

      await expect(service.getRecommendedModules()).rejects.toThrow(
        'No recommended modules found',
      );
      expect(mockPrismaService.$queryRaw).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateModule', () => {
    it('should update module and its contents when user is admin', async () => {
      const moduleId = 'mod-1';
      const userId = 'admin-1';

      mockPrismaService.user.findUnique.mockResolvedValue({
        user_id: userId,
        user_type: 'admin',
      });

      const existingModule = {
        module_id: moduleId,
        title: 'Old',
        synopsis: 'Old syn',
        thumbnail: 'old.jpg',
        age_group: ['5-7'],
        contents: [
          {
            content_id: 'c-1',
            title: 'Old block',
            text: 'Old text',
            image: null,
            video_link: null,
            template: 'TEXT',
            variant: 'left-image',
            block_id: 'block-1',
            module_id: moduleId,
          },
        ],
      };

      mockPrismaService.module.findFirst.mockResolvedValue(existingModule);

      const updatedModule = {
        ...existingModule,
        title: 'New',
        synopsis: 'New syn',
        thumbnail: 'new.jpg',
        age_group: ['8-10'],
        contents: [
          {
            ...existingModule.contents[0],
            title: 'Updated block',
          },
          {
            content_id: 'c-2',
            title: 'New block',
            text: 'New text',
            image: 'img.jpg',
            video_link: null,
            template: 'TEXT',
            variant: 'right-image',
            block_id: 'block-2',
            module_id: moduleId,
          },
        ],
      };

      mockPrismaService.module.findUnique.mockResolvedValue(updatedModule);

      const dto = {
        title: 'New',
        synopsis: 'New syn',
        thumbnail: 'new.jpg',
        age_group: ['8-10'],
        contents: [
          {
            content_id: 'c-1',
            title: 'Updated block',
            text: 'Old text',
            image: null,
            video_link: null,
            template: 'TEXT',
            variant: 'left-image',
            block_id: 'block-1',
          },
          {
            title: 'New block',
            text: 'New text',
            image: 'img.jpg',
            video_link: null,
            template: 'TEXT',
            variant: 'right-image',
            block_id: 'block-2',
          },
        ],
      } as any;

      const result = await service.updateModule(moduleId, dto, userId);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { user_id: userId },
      });

      expect(mockPrismaService.module.update).toHaveBeenCalledWith({
        where: { module_id: moduleId },
        data: {
          title: dto.title,
          synopsis: dto.synopsis,
          thumbnail: dto.thumbnail,
          age_group: dto.age_group,
        },
      });

      expect(result).toEqual({
        module_id: updatedModule.module_id,
        title: updatedModule.title,
        synopsis: updatedModule.synopsis,
        thumbnail: updatedModule.thumbnail,
        age_group: updatedModule.age_group,
        contents: updatedModule.contents.map((c) => ({
          content_id: c.content_id,
          title: c.title ?? '',
          text: c.text ?? '',
          image: c.image ?? '',
          video_link: c.video_link ?? '',
          template: c.template ?? '',
          variant: c.variant,
          block_id: c.block_id,
          module_id: c.module_id,
        })),
      });
    });

    it('should throw UnauthorizedException when user does not exist', async () => {
      const moduleId = 'mod-1';
      const userId = 'user-1';
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.updateModule(moduleId, {} as any, userId),
      ).rejects.toThrow(`User with ID ${userId} does not exist`);
    });

    it('should throw ForbiddenException when user is not admin', async () => {
      const moduleId = 'mod-1';
      const userId = 'user-1';
      mockPrismaService.user.findUnique.mockResolvedValue({
        user_id: userId,
        user_type: 'teacher',
      });

      await expect(
        service.updateModule(moduleId, {} as any, userId),
      ).rejects.toThrow(`User ${userId} is not authorized`);
    });

    it('should throw NotFoundException when module does not exist', async () => {
      const moduleId = 'mod-1';
      const userId = 'admin-1';
      mockPrismaService.user.findUnique.mockResolvedValue({
        user_id: userId,
        user_type: 'admin',
      });
      mockPrismaService.module.findFirst.mockResolvedValue(null);

      await expect(
        service.updateModule(moduleId, {} as any, userId),
      ).rejects.toThrow(`Module with ID ${moduleId} not found`);
    });
  });

  describe('deleteModule', () => {
    it('should soft delete module when user is admin', async () => {
      const moduleId = 'mod-1';
      const userId = 'admin-1';

      mockPrismaService.user.findUnique.mockResolvedValue({
        user_id: userId,
        user_type: 'admin',
      });

      mockPrismaService.module.findUnique.mockResolvedValue({
        module_id: moduleId,
      });

      await service.deleteModule(moduleId, userId);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { user_id: userId },
      });

      expect(mockPrismaService.module.update).toHaveBeenCalledWith({
        where: { module_id: moduleId },
        data: { deletedAt: expect.any(Date) },
      });
    });

    it('should throw UnauthorizedException when user does not exist', async () => {
      const moduleId = 'mod-1';
      const userId = 'user-1';
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.deleteModule(moduleId, userId)).rejects.toThrow(
        `User with ID ${userId} does not exist`,
      );
    });

    it('should throw ForbiddenException when user is not admin', async () => {
      const moduleId = 'mod-1';
      const userId = 'user-1';

      mockPrismaService.user.findUnique.mockResolvedValue({
        user_id: userId,
        user_type: 'teacher',
      });

      await expect(service.deleteModule(moduleId, userId)).rejects.toThrow(
        `User ${userId} is not authorized`,
      );
    });

    it('should throw NotFoundException when module does not exist', async () => {
      const moduleId = 'mod-1';
      const userId = 'admin-1';

      mockPrismaService.user.findUnique.mockResolvedValue({
        user_id: userId,
        user_type: 'admin',
      });

      mockPrismaService.module.findUnique.mockResolvedValue(null);

      await expect(service.deleteModule(moduleId, userId)).rejects.toThrow(
        `Module with ID ${moduleId} not found`,
      );
    });
  });
});
