import { Test, TestingModule } from '@nestjs/testing';
import { SpecialistService } from './specialist.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { UserType } from '../user/enum/user-type-enum';

describe('SpecialistService', () => {
  let service: SpecialistService;

  const mockPrismaService = {
    user: {
      findMany: jest.fn(),
    },
    specialistProfile: {
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpecialistService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<SpecialistService>(SpecialistService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getActiveSpecialists', () => {
    const DEFAULT_PAGE = 1;
    const DEFAULT_LIMIT = 10;

    const mockUser = {
      user_id: 'uuid-1',
      name: 'Dr. João Silva',
      email: 'joao@example.com',
      password: 'hashed',
      user_type: UserType.SPECIALIST,
      profile_picture: 'https://example.com/photo.jpg',
      creation_date: new Date(),
      profile: {
        specialist_id: 'uuid-1',
        specialty: 'Psicologia Infantil',
        description: 'Especialista em desenvolvimento infantil',
        council_number: 'CRP 12345',
      },
    };

    it('should return an array of specialists', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([mockUser]);

      const result = await service.getActiveSpecialists(
        DEFAULT_PAGE,
        DEFAULT_LIMIT,
      );

      expect(result).toEqual([
        {
          id: 'uuid-1',
          nome_completo: 'Dr. João Silva',
          foto: 'https://example.com/photo.jpg',
          especialidade: 'Psicologia Infantil',
          numero_conselho: 'CRP 12345',
          biografia: 'Especialista em desenvolvimento infantil',
        },
      ]);
    });

    it('should return empty array when no specialists found', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([]);

      const result = await service.getActiveSpecialists(
        DEFAULT_PAGE,
        DEFAULT_LIMIT,
      );

      expect(result).toEqual([]);
    });

    it('should filter by name and specialty', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([mockUser]);

      await service.getActiveSpecialists(
        DEFAULT_PAGE,
        DEFAULT_LIMIT,
        'João',
        'Psicologia',
      );

      expect(mockPrismaService.user.findMany).toHaveBeenCalled();
    });
  });

  describe('removeSpecialist', () => {
    it('should delete a specialist when a valid ID is provided', async () => {
      const specialistId = 'some-uuid';
      const mockSpecialist = {
        specialist_id: specialistId,
        specialty: 'Psicologia',
        description: 'Bio',
        council_number: 'CRP 12345',
      };

      mockPrismaService.specialistProfile.findUnique.mockResolvedValue(
        mockSpecialist,
      );
      mockPrismaService.specialistProfile.delete.mockResolvedValue(
        mockSpecialist,
      );

      const result = await service.removeSpecialist(specialistId);

      expect(
        mockPrismaService.specialistProfile.findUnique,
      ).toHaveBeenCalledWith({ where: { specialist_id: specialistId } });
      expect(mockPrismaService.specialistProfile.delete).toHaveBeenCalledWith({
        where: { specialist_id: specialistId },
      });
      expect(result).toEqual({
        message: `Specialist with ID ${specialistId} deleted successfully`,
      });
    });

    it('should throw a NotFoundException if the specialist does not exist', async () => {
      const specialistId = 'non-existent-uuid';

      mockPrismaService.specialistProfile.findUnique.mockResolvedValue(null);

      await expect(service.removeSpecialist(specialistId)).rejects.toThrow(
        new NotFoundException(`Specialist with ID ${specialistId} not found`),
      );

      expect(
        mockPrismaService.specialistProfile.findUnique,
      ).toHaveBeenCalledWith({ where: { specialist_id: specialistId } });
      expect(mockPrismaService.specialistProfile.delete).not.toHaveBeenCalled();
    });
  });
});
