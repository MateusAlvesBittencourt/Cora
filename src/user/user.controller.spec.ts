import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { AuthGuard } from '../auth/auth.guard';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('UserController', () => {
  let controller: UserController;
  let service: UserService;

  const mockUserService = {
    findSpecialists: jest.fn(),
    getUserById: jest.fn(),
    create: jest.fn(),
    runSeed: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        { provide: UserService, useValue: mockUserService },
        {
          provide: AuthGuard,
          useValue: { canActivate: jest.fn(() => true) },
        },
        JwtService,
        Reflector,
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findSpecialists', () => {
    it('deve chamar userService.findSpecialists com o termo de busca', async () => {
      const searchTerm = 'psicologia';
      mockUserService.findSpecialists.mockResolvedValue([]);
      await controller.findSpecialists(searchTerm);
      expect(service.findSpecialists).toHaveBeenCalledWith(searchTerm);
    });

    it('deve retornar os especialistas encontrados', async () => {
      const specialists = [{ nome_completo: 'Dr. House' }];
      mockUserService.findSpecialists.mockResolvedValue(specialists);
      const result = await controller.findSpecialists('house');
      expect(result).toEqual(specialists);
    });

    it('deve lançar BadRequestException se o termo de busca for vazio', async () => {
      await expect(controller.findSpecialists(' ')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('deve propagar NotFoundException do serviço', async () => {
      mockUserService.findSpecialists.mockRejectedValue(
        new NotFoundException(),
      );
      await expect(controller.findSpecialists('anything')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
