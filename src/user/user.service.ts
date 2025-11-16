import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ChildrenResponseDto,
  CreateUserDto,
  UserResponseDto,
  SpecialistProfileResponseDto,
  UpdateSpecialistProfileDto,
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
}
