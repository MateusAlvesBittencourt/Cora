import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Child } from '@prisma/client';
import {
  ChildrenResponseDto,
  CreateUserDto,
  UserResponseDto,
  SpecialistProfileResponseDto,
} from './dtos/user.dto';
import { UserType } from './enum/user-type-enum';
import { HashService } from '../auth/hash.service';
import { seedDatabase } from '../../prisma/seed';
import { UpdateChildrenDto, ChildResponseDto } from './dtos/user.dto';

@Injectable()
export class UserService {
  constructor(
    private prisma: PrismaService,
    private hashService: HashService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const { children, specialist_profile, ...userData } = createUserDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email: userData.email },
    });
    if (existingUser) {
      throw new ConflictException('Email already in use.');
    }

    if (!Object.values(UserType).includes(userData.user_type)) {
      throw new BadRequestException('User type invalid.');
    }

    if (
      userData.user_type === UserType.PARENT &&
      (!children || children.length === 0)
    ) {
      throw new BadRequestException('Parent must have at least one child');
    }

    if (userData.user_type === UserType.SPECIALIST && !specialist_profile) {
      throw new BadRequestException(
        'Specialist must have a specialist profile',
      );
    }

    const result = await this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          name: userData.name,
          email: userData.email,
          password: await this.hashService.hash(userData.password),
          user_type: userData.user_type,
          profile_picture: userData.profile_picture ?? '',
        },
      });

      let createdChildren: ChildrenResponseDto[] = [];
      let createdSpecialistProfile: SpecialistProfileResponseDto | null = null;

      if (userData.user_type === UserType.PARENT && children?.length) {
        const childCreationPromises = children.map((child) =>
          prisma.child.create({
            data: {
              name: child.name,
              birth_date: new Date(child.birth_date),
              age_group: child.age_group,
              parent_id: user.user_id,
            },
          }),
        );

        createdChildren = await Promise.all(childCreationPromises);
      }

      if (userData.user_type === UserType.SPECIALIST && specialist_profile) {
        createdSpecialistProfile = await prisma.specialistProfile.create({
          data: {
            specialist_id: user.user_id,
            specialty: specialist_profile.specialty,
            description: specialist_profile.description,
            council_number: specialist_profile.council_number,
          },
        });
      }

      const { password, ...userWithoutPassword } = user;
      return {
        ...userWithoutPassword,
        children: createdChildren,
        specialist_profile: createdSpecialistProfile,
      };
    });

    return result;
  }

  async getUserById(id: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { user_id: id },
      include: {
        children: {
          select: {
            child_id: true,
            name: true,
            age_group: true,
            birth_date: true,
            parent_id: true,
          },
        },
        profile: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, profile, ...rest } = user;

    const response: UserResponseDto = {
      ...rest,
      children: rest.children ?? [],
      specialist_profile: profile ?? null,
    };

    return response;
  }

  async runSeed(): Promise<string> {
    try {
      await seedDatabase();
      return 'Database seeded successfully! Created users, children, modules, contents, questions and replies.';
    } catch (error) {
      if (error instanceof Error) {
        throw new BadRequestException(
          `Failed to seed database: ${error.message}`,
        );
      }
      throw new BadRequestException('Failed to seed database');
    }
  }

  async updateChildren(
    userId: string,
    updateChildrenDto: UpdateChildrenDto,
  ): Promise<ChildResponseDto[]> {
    return await this.prisma.$transaction(async (prisma) => {
      // Validar se o usuário existe
      const user = await prisma.user.findUnique({
        where: { user_id: userId },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Validar se o array de filhos não está vazio
      if (
        !updateChildrenDto.children ||
        updateChildrenDto.children.length === 0
      ) {
        throw new BadRequestException('Children array cannot be empty');
      }

      // Validar todas as datas antes de processar
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      for (const child of updateChildrenDto.children) {
        const birthDate = new Date(child.birth_date);
        if (isNaN(birthDate.getTime())) {
          throw new BadRequestException('Invalid birth date format');
        }

        if (birthDate > now) {
          throw new BadRequestException('Birth date cannot be in the future');
        }

        if (!child.name || child.name.trim() === '') {
          throw new BadRequestException('Child name is required');
        }
      }

      // Obter IDs dos filhos fornecidos
      const incomingChildIds = new Set(
        updateChildrenDto.children
          .filter((c) => c.child_id)
          .map((c) => c.child_id),
      );

      // Obter filhos existentes do usuário
      const existingChildren = await prisma.child.findMany({
        where: { parent_id: userId },
      });

      const existingChildIds = new Set(existingChildren.map((c) => c.child_id));

      // Identificar filhos a remover
      const childrenToDelete = existingChildren
        .filter((c) => !incomingChildIds.has(c.child_id))
        .map((c) => c.child_id);

      // Remover filhos que não estão mais na lista
      if (childrenToDelete.length > 0) {
        await prisma.child.deleteMany({
          where: { child_id: { in: childrenToDelete } },
        });
      }

      const updatedChildren: ChildResponseDto[] = [];

      for (const childData of updateChildrenDto.children) {
        const childExists =
          childData.child_id && existingChildIds.has(childData.child_id);
        const createdOrUpdatedChild: Child | undefined = childExists
          ? await prisma.child.update({
              where: { child_id: childData.child_id || '' },
              data: {
                name: childData.name,
                birth_date: new Date(childData.birth_date),
                age_group: childData.age_group,
              },
            })
          : await prisma.child.create({
              data: {
                name: childData.name,
                birth_date: new Date(childData.birth_date),
                age_group: childData.age_group,
                parent_id: userId,
              },
            });

        if (createdOrUpdatedChild) {
          updatedChildren.push({
            child_id: createdOrUpdatedChild.child_id,
            name: createdOrUpdatedChild.name,
            birth_date: createdOrUpdatedChild.birth_date
              .toISOString()
              .split('T')[0],
            age_group: createdOrUpdatedChild.age_group,
          });
        }
      }

      return updatedChildren;
    });
  }
}
