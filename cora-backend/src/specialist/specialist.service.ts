import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SpecialistResponseDto } from './dtos/specialist.dto';
import { UserType } from '../user/enum/user-type-enum';

@Injectable()
export class SpecialistService {
  private readonly MAX_LIMIT = 100;

  constructor(private prisma: PrismaService) { }

  async getActiveSpecialists(
    page: number = 1,
    limit: number = 10,
    name?: string,
    specialty?: string,
  ): Promise<SpecialistResponseDto[]> {
    const normalizedPage = Math.max(1, page);
    const normalizedLimit = Math.max(1, Math.min(this.MAX_LIMIT, limit));
    const skip = (normalizedPage - 1) * normalizedLimit;

    const where: Prisma.UserWhereInput = {
      user_type: UserType.SPECIALIST,
      profile: {
        isNot: null,
      },
    };

    if (name) {
      where.name = {
        contains: name,
        mode: 'insensitive',
      };
    }

    if (specialty) {
      where.profile = {
        specialty: {
          contains: specialty,
          mode: 'insensitive',
        },
      };
    }

    const specialists = await this.prisma.user.findMany({
      where,
      include: {
        profile: true,
      },
      skip,
      take: normalizedLimit,
      orderBy: {
        name: 'asc',
      },
    });

    return specialists
      .filter((user) => user.profile !== null)
      .map(
        (user): SpecialistResponseDto => ({
          id: user.user_id,
          nome_completo: user.name,
          foto: user.profile_picture || undefined,
          especialidade: user.profile!.specialty,
          numero_conselho: user.profile!.council_number,
          biografia: user.profile!.description,
          email: user.email
        }),
      );
  }

  async getSpecialistById(id: string): Promise<SpecialistResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { user_id: id },
      include: { profile: true },
    });

    if (!user || !user.profile || user.user_type !== UserType.SPECIALIST) {
      throw new NotFoundException(`Specialist with ID ${id} not found`);
    }

    return {
      id: user.user_id,
      nome_completo: user.name,
      email: user.email,
      foto: user.profile_picture || undefined,
      especialidade: user.profile.specialty,
      numero_conselho: user.profile.council_number,
      biografia: user.profile.description,
    };
  }

  async removeSpecialist(id: string): Promise<{ message: string }> {
    const specialist = await this.prisma.specialistProfile.findUnique({
      where: { specialist_id: id },
    });

    if (!specialist) {
      throw new NotFoundException(`Specialist with ID ${id} not found`);
    }

    await this.prisma.specialistProfile.delete({
      where: { specialist_id: id },
    });

    return { message: `Specialist with ID ${id} deleted successfully` };
  }
}
