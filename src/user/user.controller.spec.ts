/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { CreateUserDto, UserResponseDto } from './dtos/user.dto';
import { UserCreationGuard } from './guards/user-creation.guard';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import { UserType } from './enum/user-type-enum';

const mockUserService = {
  runSeed: jest.fn(),
  create: jest.fn(),
  getUserById: jest.fn(),
};

describe('UserController', () => {
  let controller: UserController;
  let service: UserService;

  const EXPECTED_CALLS = 1;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    })
      .overrideGuard(UserCreationGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UserController>(UserController);
    service = module.get<UserService>(UserService);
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
      expect(service.runSeed).toHaveBeenCalledTimes(EXPECTED_CALLS);
      expect(service.runSeed).toHaveBeenCalledWith();
    });
  });

  describe('create', () => {
    it('should call userService.create with the DTO and return the new user', async () => {
      const createUserDto: CreateUserDto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        user_type: UserType.PARENT,
      };

      const expectedUser: UserResponseDto = {
        user_id: 'new-uuid',
        name: 'Test User',
        email: 'test@example.com',
        user_type: UserType.PARENT,
        children: [],
        specialist_profile: null,
      };

      mockUserService.create.mockResolvedValue(expectedUser);

      const result = await controller.create(createUserDto);

      expect(result).toBe(expectedUser);
      expect(service.create).toHaveBeenCalledTimes(EXPECTED_CALLS);
      expect(service.create).toHaveBeenCalledWith(createUserDto);
    });
  });

  describe('getUserById', () => {
    it('should call userService.getUserById with correct IDs and return the user', async () => {
      const targetUserId = 'target-user-id';
      const requesterUserId = 'requester-user-id';

      const mockReqPayload = {
        payload: {
          userId: requesterUserId,
          userType: UserType.PARENT,
        },
      };

      const mockReq = mockReqPayload as AuthenticatedRequest;
      const expectedUserResponse: UserResponseDto = {
        user_id: targetUserId,
        name: 'Target User',
        email: 'target@example.com',
        user_type: UserType.PARENT,
        children: [],
        specialist_profile: null,
      };

      mockUserService.getUserById.mockResolvedValue(expectedUserResponse);

      const result = await controller.getUserById(targetUserId, mockReq);

      expect(result).toBe(expectedUserResponse);
      expect(service.getUserById).toHaveBeenCalledTimes(EXPECTED_CALLS);
      expect(service.getUserById).toHaveBeenCalledWith(
        targetUserId,
        requesterUserId,
      );
    });
  });
});
