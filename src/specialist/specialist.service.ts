import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SpecialistResponseDto } from './dtos/specialist.dto';
import { UserType } from '../user/enum/user-type-enum';

@Injectable()
export class SpecialistService {
  constructor(private prisma: PrismaService) {}

  async getActiveSpecialists(
    page: number = 1,
    limit: number = 10,
    name?: string,
    specialty?: string,
  ): Promise<SpecialistResponseDto[]> {
    const normalizedPage = Math.max(1, page);
    const normalizedLimit = Math.max(1, limit);
    const skip = (normalizedPage - 1) * normalizedLimit;

    const where: Prisma.UserWhereInput = {
      user_type: UserType.SPECIALIST,
      profile: specialty
        ? {
            is: {
              specialty: {
                contains: specialty,
                mode: 'insensitive',
              },
            },
          }
        : {
            isNot: null,
          },
    };

    if (name) {
      where.name = {
        contains: name,
        mode: 'insensitive',
      };
    }

    const specialists = await this.prisma.user.findMany({
      where,
      include: {
        profile: true,
      },
      skip,
      take: normalizedLimit,
    });

    return specialists
      .filter((user) => user.profile)
      .map((user) => ({
        id: user.user_id,
        nome_completo: user.name,
        foto: user.profile_picture,
        especialidade: user.profile!.specialty,
        numero_conselho: user.profile!.council_number,
        biografia: user.profile!.description,
      }));
  }
}
