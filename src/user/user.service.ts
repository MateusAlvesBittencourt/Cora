import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Child } from '@prisma/client';
import {
  ChildrenResponseDto,
  CreateUserDto,
  UserResponseDto,
  SpecialistProfileResponseDto,
  UpdateSpecialistProfileDto,
  SpecialistResponseDto,
  UpdateUserDto,
  SpecialistUserResponseDto,
  UpdateChildrenDto,
  ChildResponseDto,
} from './dtos/user.dto';
import { UserType } from './enum/user-type-enum';
import { HashService } from '../auth/hash.service';
import { seedDatabase } from '../../prisma/seed';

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

  async getUserById(
    id: string,
    requesterId: string,
  ): Promise<UserResponseDto | SpecialistUserResponseDto> {
    if (!id) {
      throw new BadRequestException('User id is required.');
    }
    const requesterUser = await this.prisma.user.findUnique({
      where: { user_id: requesterId },
      select: { user_type: true },
    });

    if (!requesterUser) {
      throw new ForbiddenException('Invalid requester credentials.');
    }

    const isAdmin = (requesterUser.user_type as UserType) === UserType.ADMIN;
    const isSelf = id === requesterId;

    if (!isAdmin && !isSelf) {
      throw new ForbiddenException(
        'You are not allowed to access this resource.',
      );
    }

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

    if (user?.user_type === UserType.PARENT && isAdmin) {
      throw new ForbiddenException('Admins cannot access parent profiles.');
    }

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, profile, ...rest } = user;

    if ((rest.user_type as UserType) === UserType.SPECIALIST) {
      const specialistResponse: SpecialistUserResponseDto = {
        user_id: rest.user_id,
        name: rest.name,
        email: rest.email,
        user_type: rest.user_type,
        profile_picture: rest.profile_picture ?? undefined,
        specialist_profile: profile as SpecialistProfileResponseDto,
      };

      return specialistResponse;
    }

    const response: UserResponseDto = {
      ...rest,
      children: rest.children ?? [],
      specialist_profile: profile ?? null,
    };

    return response;
  }

  async findSpecialists(search: string): Promise<SpecialistResponseDto[]> {
    const specialists = await this.prisma.user.findMany({
      where: {
        user_type: UserType.SPECIALIST,
        profile: {
          isNot: null,
        },
        OR: [
          {
            name: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            profile: {
              specialty: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
        ],
      },
      include: {
        profile: true,
      },
      orderBy: {
        name: 'asc',
      },
      take: 50,
    });

    return specialists
      .filter((user) => user.profile !== null)
      .map(
        (user): SpecialistResponseDto => ({
          id: user.user_id,
          nome_completo: user.name,
          foto: user.profile_picture || '',
          especialidade: user.profile!.specialty,
          numero_conselho: user.profile!.council_number,
          biografia: user.profile!.description,
        }),
      );
  }

  async runSeed(): Promise<string> {
    try {
      const seedFn = seedDatabase as unknown as () => Promise<void>;
      await seedFn();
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

  async updateSpecialistProfile(
    specialistId: string,
    dto: UpdateSpecialistProfileDto,
  ) {
    const specialist = await this.prisma.user.findUnique({
      where: { user_id: specialistId },
      include: { profile: true },
    });

    if (
      !specialist ||
      (specialist.user_type as UserType) !== UserType.SPECIALIST
    ) {
      throw new NotFoundException('Especialista não encontrado');
    }

    const updatedUser = await this.prisma.user.update({
      where: { user_id: specialistId },
      data: {
        name: dto.full_name ?? specialist.name,
        profile_picture: dto.photo ?? specialist.profile_picture,
        profile: {
          update: {
            specialty: dto.specialty ?? specialist.profile?.specialty,
            description: dto.biography ?? specialist.profile?.description,
            council_number:
              dto.council_number ?? specialist.profile?.council_number,
          },
        },
      },
      include: { profile: true },
    });

    const { password, ...userWithoutPassword } = updatedUser;

    return {
      message: 'Especialista atualizado com sucesso',
      specialist: {
        user_id: userWithoutPassword.user_id,
        nome_completo: userWithoutPassword.name,
        especialidade: userWithoutPassword.profile?.specialty,
        numero_conselho: userWithoutPassword.profile?.council_number,
        biografia: userWithoutPassword.profile?.description,
        foto: userWithoutPassword.profile_picture,
      },
    };
  }

  async updateUser(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!user) throw new NotFoundException('Usuário não encontrado.');

    if (dto.email && dto.email !== user.email) {
      const existingEmail = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });
      if (existingEmail) throw new BadRequestException('Email já está em uso.');
    }

    const updated = await this.prisma.user.update({
      where: { user_id: userId },
      data: {
        name: dto.name ?? user.name,
        email: dto.email ?? user.email,
        profile_picture: dto.profile_picture ?? user.profile_picture,
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        profile_picture: true,
        user_type: true,
        creation_date: true,
      },
    });

    return updated;
  }

  async validateUpdateUser(authUserId: string, targetId: string) {
    const authUser = await this.prisma.user.findUnique({
      where: { user_id: authUserId },
    });

    if (!authUser) throw new UnauthorizedException();

    const authType = authUser.user_type as UserType;

    if (authType === UserType.SPECIALIST) {
      throw new ForbiddenException('Specialist não pode atualizar usuários.');
    }

    if (authType === UserType.PARENT && authUserId !== targetId) {
      throw new ForbiddenException('Parent só pode atualizar a si mesmo.');
    }

    if (authType === UserType.ADMIN) {
      const target = await this.prisma.user.findUnique({
        where: { user_id: targetId },
      });

      if (!target) throw new NotFoundException('Usuário não encontrado.');

      const targetType = target.user_type as UserType;

      if (targetType === UserType.PARENT) {
        throw new ForbiddenException(
          'Admin não tem permissão para atualizar usuários do tipo Parent.',
        );
      }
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

      const children = updateChildrenDto.children;

      for (const child of children) {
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
        children.filter((c) => c.child_id).map((c) => c.child_id!),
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

      for (const childData of children) {
        const childExists =
          childData.child_id && existingChildIds.has(childData.child_id);
        const createdOrUpdatedChild: Child = childExists
          ? await prisma.child.update({
              where: { child_id: childData.child_id! },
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

        updatedChildren.push({
          child_id: createdOrUpdatedChild.child_id,
          name: createdOrUpdatedChild.name,
          birth_date: createdOrUpdatedChild.birth_date
            .toISOString()
            .split('T')[0],
          age_group: createdOrUpdatedChild.age_group,
        });
      }

      return updatedChildren;
    });
  }
}
