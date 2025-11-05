import { Test, TestingModule } from '@nestjs/testing';
import { ForumController } from './forum.controller';
import { ForumService } from './forum.service';
import { AuthGuard } from '../auth/auth.guard';
import { JwtService } from '@nestjs/jwt';
import { mockCreateQuestionDto, mockQuestionResponseDto } from './forum.mock';
import { AuthenticatedRequest } from '../auth/dtos/auth.dto';

describe('ForumController', () => {
  let controller: ForumController;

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
      mockForumService.create.mockResolvedValue(mockQuestionResponseDto);
      const result = await controller.create(
        mockRequest,
        mockCreateQuestionDto,
      );
      expect(result).toEqual(mockQuestionResponseDto);
      expect(mockForumService.create).toHaveBeenCalledWith(
        mockCreateQuestionDto,
        userId,
      );
    });

    it('should throw and return the service error when create fails', async () => {
      const errorMessage = 'Simulated error during forum post creation';
      mockForumService.create.mockRejectedValue(new Error(errorMessage));

      await expect(
        controller.create(mockRequest, mockCreateQuestionDto),
      ).rejects.toThrow(errorMessage);

      expect(mockForumService.create).toHaveBeenCalledWith(
        mockCreateQuestionDto,
        userId,
      );
    });
  });
});
