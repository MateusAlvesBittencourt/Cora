import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ChildrenResponseDto,
  CreateUserDto,
  UserResponseDto,
  SpecialistProfileResponseDto,
  UpdateUserDto,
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

  async updateUser(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!user) throw new NotFoundException('Usuário não encontrado.');

    if (dto.email !== user.email) {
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
}
