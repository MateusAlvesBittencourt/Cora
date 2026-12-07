import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import {
  ModuleCardRequestDto,
  ModuleCardResponseDto,
  ModuleCardResponseDtoWithContent,
  ModuleFullResponseDto,
  UpdateModuleDto,
} from './dtos/module.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

interface RandomModuleResult {
  module_id: string;
  title: string;
  synopsis: string;
  thumbnail: string;
  age_group: string[];
}

@Injectable()
export class ModuleService {
  constructor(private prisma: PrismaService) {}

  async create(
    dto: Omit<ModuleCardRequestDto, 'module_id'>,
    userId: string,
  ): Promise<ModuleCardResponseDtoWithContent> {
    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
      select: { user_id: true },
    });
    if (!user) {
      throw new BadRequestException(`User with ID ${userId} does not exist`);
    }

    const module = await this.prisma.module.create({
      data: {
        title: dto.title,
        synopsis: dto.synopsis,
        thumbnail: dto.thumbnail,
        age_group: dto.age_group,
        user_id: userId,
        contents: dto.contents?.length
          ? {
              create: dto.contents.map((c) => ({
                title: c.title ?? null,
                text: c.text ?? null,
                image: c.image ?? null,
                video_link: c.video_link ?? null,
                template: c.template,
                variant: c.variant,
                block_id: c.block_id,
              })),
            }
          : undefined,
      },
      include: { contents: true },
    });

    return {
      module_id: module.module_id,
      title: module.title,
      synopsis: module.synopsis,
      thumbnail: module.thumbnail,
      age_group: module.age_group,
      contents: module.contents.map((c) => ({
        content_id: c.content_id,
        title: c.title ?? '',
        text: c.text ?? '',
        image: c.image ?? '',
        video_link: c.video_link ?? '',
        template: c.template,
        variant: c.variant,
        block_id: c.block_id,
      })),
    };
  }

  async getModuleById(moduleId: string): Promise<ModuleFullResponseDto> {
    const mod = await this.prisma.module.findFirst({
      where: { module_id: moduleId, deletedAt: null },
    });
    if (!mod) throw new BadRequestException('Module not found');

    const contents = await this.prisma.content.findMany({
      where: { module_id: mod.module_id },
    });

    return {
      title: mod.title,
      age_group: mod.age_group,
      module_id: mod.module_id,
      synopsis: mod.synopsis,
      thumbnail: mod.thumbnail,
      contents: contents.map((c) => ({
        content_id: c.content_id,
        text: c.text ?? '',
        image: c.image ?? '',
        template: c.template ?? '',
        video_link: c.video_link ?? '',
        block_id: c.block_id,
        variant: c.variant,
        title: c.title ?? '',
        module_id: c.module_id,
      })),
    };
  }

  async getRecentModules(
    ageGroups?: string[],
  ): Promise<ModuleCardResponseDto[]> {
    const where: Prisma.ModuleWhereInput = { deletedAt: null };
    if (ageGroups?.length) {
      // string in array
      where.age_group = { hasSome: ageGroups };
    }

    const modules = await this.prisma.module.findMany({
      where,
      orderBy: { creation_date: 'desc' },
    });
    if (!modules.length)
      throw new BadRequestException('No recent modules found');

    return modules.map((m) => ({
      module_id: m.module_id,
      title: m.title,
      synopsis: m.synopsis,
      thumbnail: m.thumbnail,
      age_group: m.age_group,
    }));
  }

  async getPopularModules(
    ageGroups?: string[],
  ): Promise<ModuleCardResponseDto[]> {
    const where: Prisma.ModuleWhereInput = { deletedAt: null };
    if (ageGroups?.length) {
      where.age_group = { hasSome: ageGroups };
    }

    const modules = await this.prisma.module.findMany({
      where,
      orderBy: { views: 'desc' },
    });
    if (!modules.length)
      throw new BadRequestException('No popular modules found');

    return modules.map((m) => ({
      module_id: m.module_id,
      title: m.title,
      synopsis: m.synopsis,
      thumbnail: m.thumbnail,
      age_group: m.age_group,
    }));
  }

  async getRecommendedModules(
    ageGroups?: string[],
  ): Promise<ModuleCardResponseDto[]> {
    // Use raw SQL for ORDER BY RANDOM() and text[] overlap (&&)
    const ageGroupFilter =
      ageGroups && ageGroups.length > 0
        ? Prisma.sql`AND "age_group" && ARRAY[${Prisma.join(ageGroups)}]::text[]`
        : Prisma.empty;

    const modules = await this.prisma.$queryRaw<RandomModuleResult[]>`
      SELECT "module_id", "title", "synopsis", "thumbnail", "age_group"
      FROM "Module"
      WHERE "deletedAt" IS NULL
      ${ageGroupFilter}
      ORDER BY RANDOM()
    `;
    if (!modules.length)
      throw new BadRequestException('No recommended modules found');

    return modules.map((m) => ({
      module_id: m.module_id,
      title: m.title,
      synopsis: m.synopsis,
      thumbnail: m.thumbnail,
      age_group: m.age_group,
    }));
  }

  async searchModuleByKeyword(
    keyword: string,
    ageGroups?: string[],
  ): Promise<ModuleCardResponseDto[]> {
    const base: Prisma.ModuleWhereInput = {
      deletedAt: null,
      OR: [
        { title: { contains: keyword, mode: 'insensitive' } },
        { synopsis: { contains: keyword, mode: 'insensitive' } },
      ],
    };

    const where: Prisma.ModuleWhereInput =
      ageGroups && ageGroups.length > 0
        ? { AND: [base, { age_group: { hasSome: ageGroups } }] }
        : base;

    const modules = await this.prisma.module.findMany({
      where,
      select: {
        module_id: true,
        title: true,
        thumbnail: true,
        synopsis: true,
        age_group: true,
      },
    });

    return modules.map((m) => ({
      module_id: m.module_id,
      title: m.title,
      synopsis: m.synopsis,
      thumbnail: m.thumbnail,
      age_group: m.age_group,
    }));
  }

  async updateModule(
    moduleId: string,
    dto: UpdateModuleDto,
    userId: string,
  ): Promise<ModuleFullResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { user_id: userId } });
    if (!user) throw new UnauthorizedException(`User with ID ${userId} does not exist`);
    if (user.user_type !== 'admin') throw new ForbiddenException(`User ${userId} is not authorized`);

    const existingModule = await this.prisma.module.findFirst({
      where: { module_id: moduleId, deletedAt: null },
      include: { contents: true },
    });
    if (!existingModule) throw new NotFoundException(`Module with ID ${moduleId} not found`);

    const result = await this.prisma.$transaction(async (tx) => {
      await tx.module.update({
        where: { module_id: moduleId },
        data: {
          title: dto.title ?? existingModule.title,
          synopsis: dto.synopsis ?? existingModule.synopsis,
          thumbnail: dto.thumbnail ?? existingModule.thumbnail,
          age_group: dto.age_group ?? existingModule.age_group,
        },
      });

      if (dto.contents) {
        const incoming = dto.contents;

        const existingIds = new Set(existingModule.contents.map((c) => c.content_id));
        const incomingIds = new Set(
          incoming.filter((c) => !!c.content_id).map((c) => c.content_id as string),
        );

        const idsToDelete = [...existingIds].filter((id) => !incomingIds.has(id));
        if (idsToDelete.length) {
          await tx.content.deleteMany({
            where: { module_id: moduleId, content_id: { in: idsToDelete } },
          });
        }

        for (const c of incoming) {
          const data = {
            title: c.title ?? null,
            text: c.text ?? null,
            image: c.image ?? null,
            video_link: c.video_link ?? null,
            template: c.template,
            variant: c.variant,
            block_id: c.block_id,
          };

          if (c.content_id && existingIds.has(c.content_id)) {
            await tx.content.update({
              where: { content_id: c.content_id },
              data,
            });
          } else {
            await tx.content.create({
              data: { ...data, module_id: moduleId },
            });
          }
        }
      }

      const refreshed = await tx.module.findUnique({
        where: { module_id: moduleId },
        include: { contents: true },
      });

      if (!refreshed) {
        throw new NotFoundException(`Module with ID ${moduleId} not found after update`);
      }
      return refreshed;
    });

    return {
      module_id: result.module_id,
      title: result.title,
      synopsis: result.synopsis,
      thumbnail: result.thumbnail,
      age_group: result.age_group,
      contents: result.contents.map((c) => ({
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
    };
  }

  async deleteModule(moduleId: string, userId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
    });
    if (!user)
      throw new UnauthorizedException(`User with ID ${userId} does not exist`);
    if (user.user_type !== 'admin')
      throw new ForbiddenException(`User ${userId} is not authorized`);

    const existingModule = await this.prisma.module.findUnique({
      where: { module_id: moduleId },
    });
    if (!existingModule)
      throw new NotFoundException(`Module with ID ${moduleId} not found`);

    await this.prisma.module.update({
      where: { module_id: moduleId },
      data: { deletedAt: new Date() },
    });
  }
}
