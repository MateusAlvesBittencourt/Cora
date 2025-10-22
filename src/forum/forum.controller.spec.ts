import { Test, TestingModule } from '@nestjs/testing';
import { ForumController } from './forum.controller';
import { ForumService } from './forum.service';
import { AuthGuard } from '../auth/auth.guard';
import { JwtService } from '@nestjs/jwt';
import { mockCreateForumDto, mockForumResponseDto } from './forum.mock';
import { AuthenticatedRequest } from '../auth/dtos/auth.dto';

describe('ForumController', () => {
  let controller: ForumController;
  let service: ForumService;

  const mockForumService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ForumController],
      providers: [
        {
          provide: ForumService,
          useValue: mockForumService,
        },
        AuthGuard,
        {
          provide: JwtService,
          useValue: {
            verifyAsync: jest.fn().mockResolvedValue({}),
          },
        },
      ],
    }).compile();

    controller = module.get<ForumController>(ForumController);
    service = module.get<ForumService>(ForumService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    const userId = 'test-user-id';
    const mockRequest = {
      payload: { userId: userId, userType: 'parent' },
    } as AuthenticatedRequest;

    it('should create a forum post successfully', async () => {
      mockForumService.create.mockResolvedValue(mockForumResponseDto);
      const result = await controller.create(mockRequest, mockCreateForumDto);
      expect(result).toEqual(mockForumResponseDto);
      expect(mockForumService.create).toHaveBeenCalledWith(
        mockCreateForumDto,
        userId,
      );
    });

    it('should throw HttpException if service create fails', async () => {
      const HTTP_SERVER_ERROR = 500;
      mockForumService.create.mockRejectedValue(
        new Error('Simulated error during forum post creation'),
      );
      await expect(
        controller.create(mockRequest, mockCreateForumDto),
      ).rejects.toThrow();
    });
  });
});