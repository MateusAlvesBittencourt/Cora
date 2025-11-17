/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';
import { HashService } from '../auth/hash.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import {
  mockPrismaService,
  mockHashService,
  mockUser,
  mockChild,
  mockUpdateChildrenDto,
} from './user.mocks';

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: HashService, useValue: mockHashService },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    jest.clearAllMocks();
  });

  describe('getUserById', () => {
    it('should return user data when user exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.getUserById('u1');

      expect(result.user_id).toBe('u1');
      expect(result.email).toBe('test@example.com');
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.getUserById('u1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateChildren', () => {
    it('should update children successfully', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.child.findMany.mockResolvedValue([mockChild]);
      mockPrismaService.child.update.mockResolvedValue(mockChild);
      mockPrismaService.$transaction.mockImplementation((callback) => {
        return callback(mockPrismaService);
      });

      const result = await service.updateChildren('u1', mockUpdateChildrenDto);

      expect(result).toHaveLength(1);
      expect(result[0].child_id).toBe('c1');
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.$transaction.mockImplementation((callback) => {
        return callback(mockPrismaService);
      });

      await expect(
        service.updateChildren('u1', mockUpdateChildrenDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for invalid birth date', async () => {
      const invalidDto = {
        children: [
          { ...mockUpdateChildrenDto.children[0], birth_date: 'invalid-date' },
        ],
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.$transaction.mockImplementation((callback) => {
        return callback(mockPrismaService);
      });

      await expect(service.updateChildren('u1', invalidDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
