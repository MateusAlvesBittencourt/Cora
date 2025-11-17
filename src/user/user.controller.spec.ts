import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { UserCreationGuard } from './guards/user-creation.guard';
import type { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import {
  mockCreateUserDto,
  mockUpdateUserDto,
  mockUserResponse,
} from './user.mocks';

describe('UserController', () => {
  let controller: UserController;

  const mockUserService = {
    create: jest.fn(),
    updateUser: jest.fn(),
    getUserById: jest.fn(),
    runSeed: jest.fn(),
    validateUpdateUser: jest.fn(),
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
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      mockUserService.create.mockResolvedValue(mockUserResponse);

      const result = await controller.create(mockCreateUserDto);

      expect(result).toEqual(mockUserResponse);

      expect(mockUserService.create).toHaveBeenCalledWith(mockCreateUserDto);
    });
  });

  describe('updateUser', () => {
    it('should update user data and return message', async () => {
      const req = { payload: { userId: '123' } } as AuthenticatedRequest;
      const updatedUser = {
        user_id: '123',
        name: mockUpdateUserDto.name ?? 'Updated',
      };

      mockUserService.updateUser.mockResolvedValue(updatedUser);

      const result = await controller.updateUser(
        req.payload.userId,
        req,
        mockUpdateUserDto,
      );

      expect(result).toEqual({
        message: 'Dados atualizados com sucesso.',
        data: updatedUser,
      });
      expect(mockUserService.updateUser).toHaveBeenCalledWith(
        '123',
        mockUpdateUserDto,
      );
    });
  });

  describe('getUserById', () => {
    it('should return user by id', async () => {
      const req = { payload: { userId: 'u1' } } as AuthenticatedRequest;
      mockUserService.getUserById.mockResolvedValue(mockUserResponse);

      const result = await controller.getUserById(req);

      expect(result).toEqual(mockUserResponse);
      expect(mockUserService.getUserById).toHaveBeenCalledWith('u1');
    });
  });
});
