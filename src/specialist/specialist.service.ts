import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SpecialistService {
  constructor(private readonly prisma: PrismaService) {}

  async remove(id: string) {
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
