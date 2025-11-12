import { Test, TestingModule } from '@nestjs/testing';
import { SpecialistService } from './specialist.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('SpecialistService', () => {
  let service: SpecialistService;
  let prisma: PrismaService;

  const prismaMock = {
    specialistProfile: {
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpecialistService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<SpecialistService>(SpecialistService);
    prisma = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('remove', () => {
    it('should delete a specialist when a valid ID is provided', async () => {
      const specialistId = 'some-uuid';
      const mockSpecialist = { specialist_id: specialistId, name: 'Dr. John Doe' };

      prismaMock.specialistProfile.findUnique.mockResolvedValue(mockSpecialist);
      prismaMock.specialistProfile.delete.mockResolvedValue(mockSpecialist);

      const result = await service.remove(specialistId);

      expect(prisma.specialistProfile.findUnique).toHaveBeenCalledWith({
        where: { specialist_id: specialistId },
      });
      expect(prisma.specialistProfile.delete).toHaveBeenCalledWith({
        where: { specialist_id: specialistId },
      });
      expect(result).toEqual({
        message: `Specialist with ID ${specialistId} deleted successfully`,
      });
    });

    it('should throw a NotFoundException if the specialist does not exist', async () => {
      const specialistId = 'non-existent-uuid';

      prismaMock.specialistProfile.findUnique.mockResolvedValue(null);

      await expect(service.remove(specialistId)).rejects.toThrow(
        new NotFoundException(`Specialist with ID ${specialistId} not found`),
      );

      expect(prisma.specialistProfile.findUnique).toHaveBeenCalledWith({
        where: { specialist_id: specialistId },
      });
      expect(prisma.specialistProfile.delete).not.toHaveBeenCalled();
    });
  });
});
