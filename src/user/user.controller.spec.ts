import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { UserCreationGuard } from './guards/user-creation.guard';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import { mockUpdateChildrenDto } from './user.mocks';

describe('UserController', () => {
  let controller: UserController;

  const mockUserService = {
    updateChildren: jest.fn(),
  };

  const mockAuthGuard = {
    canActivate: jest.fn(() => true),
  };

  const mockRolesGuard = {
    canActivate: jest.fn(() => true),
  };

  const mockUserCreationGuard = {
    canActivate: jest.fn(() => true),
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        { provide: UserService, useValue: mockUserService },
        { provide: AuthGuard, useValue: mockAuthGuard },
        { provide: RolesGuard, useValue: mockRolesGuard },
        { provide: UserCreationGuard, useValue: mockUserCreationGuard },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    jest.clearAllMocks();
  });

  describe('updateChildren', () => {
    const mockRequest = {
      payload: { userId: 'user-123', userType: 'parent' },
    } as AuthenticatedRequest;

    it('should update children successfully', async () => {
      const mockResponse = [
        {
          child_id: 'c1',
          name: 'Child',
          birth_date: '2020-01-01',
          age_group: '5-7',
        },
      ];
      mockUserService.updateChildren.mockResolvedValue(mockResponse);

      const result = await controller.updateChildren(
        mockRequest,
        mockUpdateChildrenDto,
      );

      expect(result).toEqual(mockResponse);
      expect(mockUserService.updateChildren).toHaveBeenCalledWith(
        'user-123',
        mockUpdateChildrenDto,
      );
    });

    it('should throw BadRequestException for empty search', async () => {
      const emptyDto = { children: [] };

      mockUserService.updateChildren.mockRejectedValue(
        new BadRequestException('Children array cannot be empty'),
      );

      await expect(
        controller.updateChildren(mockRequest, emptyDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should propagate NotFoundException from service', async () => {
      mockUserService.updateChildren.mockRejectedValue(new NotFoundException());

      await expect(
        controller.updateChildren(mockRequest, mockUpdateChildrenDto),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
