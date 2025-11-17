import { Test, TestingModule } from '@nestjs/testing';
import { SpecialistController } from './specialist.controller';
import { SpecialistService } from './specialist.service';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { HttpException, HttpStatus } from '@nestjs/common';

describe('SpecialistController', () => {
  let controller: SpecialistController;

  const mockSpecialistService = {
    getActiveSpecialists: jest.fn(),
    removeSpecialist: jest.fn(),
  };

  const mockJwtService = {
    verify: jest.fn(),
    sign: jest.fn(),
  };

  const mockReflector = {
    get: jest.fn(),
    getAllAndOverride: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SpecialistController],
      providers: [
        {
          provide: SpecialistService,
          useValue: mockSpecialistService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: Reflector,
          useValue: mockReflector,
        },
      ],
    }).compile();

    controller = module.get<SpecialistController>(SpecialistController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getSpecialists', () => {
    const DEFAULT_PAGE = 1;
    const DEFAULT_LIMIT = 10;

    it('should return an array of specialists', async () => {
      const mockSpecialists = [
        {
          id: 'uuid-1',
          nome_completo: 'Dr. João Silva',
          foto: 'https://example.com/photo.jpg',
          especialidade: 'Psicologia Infantil',
          numero_conselho: 'CRP 12345',
          biografia: 'Especialista em desenvolvimento infantil',
        },
      ];

      mockSpecialistService.getActiveSpecialists.mockResolvedValue(
        mockSpecialists,
      );

      const result = await controller.getSpecialists('1', '10');

      expect(result).toEqual(mockSpecialists);
      expect(mockSpecialistService.getActiveSpecialists).toHaveBeenCalledWith(
        DEFAULT_PAGE,
        DEFAULT_LIMIT,
        undefined,
        undefined,
      );
    });

    it('should throw HttpException with NO_CONTENT when no specialists found', async () => {
      mockSpecialistService.getActiveSpecialists.mockResolvedValue([]);

      await expect(controller.getSpecialists('1', '10')).rejects.toThrow(
        new HttpException('No specialist found', HttpStatus.NO_CONTENT),
      );
    });

    it('should call service with correct pagination parameters', async () => {
      const page = 2;
      const limit = 20;
      const mockSpecialists = [
        {
          id: 'uuid-1',
          nome_completo: 'Dr. João Silva',
          foto: undefined,
          especialidade: 'Psicologia',
          numero_conselho: 'CRP 12345',
          biografia: 'Bio',
        },
      ];

      mockSpecialistService.getActiveSpecialists.mockResolvedValue(
        mockSpecialists,
      );

      await controller.getSpecialists('2', '20', 'João', 'Psicologia');

      expect(mockSpecialistService.getActiveSpecialists).toHaveBeenCalledWith(
        page,
        limit,
        'João',
        'Psicologia',
      );
    });

    it('should normalize invalid page and limit values', async () => {
      const mockSpecialists = [
        {
          id: 'uuid-1',
          nome_completo: 'Dr. João Silva',
          foto: undefined,
          especialidade: 'Psicologia',
          numero_conselho: 'CRP 12345',
          biografia: 'Bio',
        },
      ];

      mockSpecialistService.getActiveSpecialists.mockResolvedValue(
        mockSpecialists,
      );

      await controller.getSpecialists('invalid', '-5');

      expect(mockSpecialistService.getActiveSpecialists).toHaveBeenCalledWith(
        DEFAULT_PAGE,
        DEFAULT_LIMIT,
        undefined,
        undefined,
      );
    });
  });

  describe('remove', () => {
    it('should call specialistService.removeSpecialist with the correct id and return a success message', async () => {
      const specialistId = 'some-uuid';
      const expectedResult = {
        message: `Specialist with ID ${specialistId} deleted successfully`,
      };
      mockSpecialistService.removeSpecialist.mockResolvedValue(expectedResult);

      const result = await controller.remove(specialistId);

      expect(result).toEqual(expectedResult);
      expect(mockSpecialistService.removeSpecialist).toHaveBeenCalledWith(
        specialistId,
      );
    });
  });
});
