/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { UserCreationGuard } from './guards/user-creation.guard';
import type { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import {
  mockCreateUserDto,
  mockSpecialistProfile,
  mockSpecialistProfiles,
  mockSpecialistResponse,
  mockUserResponse,
} from './user.mocks';
import { UserType } from './enum/user-type-enum';

describe('UserController', () => {
  let controller: UserController;
  let service: jest.Mocked<UserService>;

  const mockUserService = {
    create: jest.fn(),
    updateUser: jest.fn(),
    getUserById: jest.fn(),
    runSeed: jest.fn(),
    updateSpecialistProfile: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: mockUserService }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(UserCreationGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<UserController>(UserController);
    service = module.get(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('seedDatabase', () => {
    it('should call userService.runSeed and return its result', async () => {
      const seedResult = 'Database seeded!';
      mockUserService.runSeed.mockResolvedValue(seedResult);

      const result = await controller.seedDatabase();

      expect(result).toBe(seedResult);
      expect(service.runSeed).toHaveBeenCalledTimes(1);
      expect(service.runSeed).toHaveBeenCalledWith();
    });
  });

  describe('create', () => {
    it('should create a new user', async () => {
      mockUserService.create.mockResolvedValue(mockUserResponse);

      const result = await controller.create(mockCreateUserDto);

      expect(result).toEqual(mockUserResponse);
      expect(mockUserService.create).toHaveBeenCalledWith(mockCreateUserDto);
    });
  });

  describe('getUserById', () => {
    it('should return user by id', async () => {
      const req = { payload: { userId: 'u1' } } as AuthenticatedRequest;
      mockUserService.getUserById.mockResolvedValue(mockUserResponse);

      const result = await controller.getUserById('', req);

      expect(result).toEqual(mockUserResponse);
      expect(mockUserService.getUserById).toHaveBeenCalledWith('u1');
    });
  });

  describe('updateSpecialistProfile', () => {
    const specialistId = 'u456';

    it('should update specialist profile when user is ADMIN', async () => {
      const req = {
        payload: { userType: UserType.ADMIN, userId: 'admin123' },
      } as AuthenticatedRequest;

      mockUserService.updateSpecialistProfile = jest
        .fn()
        .mockResolvedValue(mockSpecialistResponse);

      const result = await controller.updateSpecialistProfile(
        specialistId,
        mockSpecialistProfiles,
        req,
      );

      expect(result).toEqual(mockSpecialistResponse);
      expect(mockUserService.updateSpecialistProfile).toHaveBeenCalledWith(
        specialistId,
        mockSpecialistProfile,
      );
    });

    it('should throw ForbiddenException if user is not ADMIN', async () => {
      const req = {
        payload: { userType: UserType.PARENT, userId: 'u123' },
      } as AuthenticatedRequest;

      await expect(
        controller.updateSpecialistProfile(
          specialistId,
          mockSpecialistProfiles,
          req,
        ),
      ).rejects.toThrow(
        'Acesso negado: apenas administradores podem editar especialistas',
      );

      expect(mockUserService.updateSpecialistProfile).not.toHaveBeenCalled();
    });
  });
});
