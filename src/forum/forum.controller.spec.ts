import { Test, TestingModule } from '@nestjs/testing';
import { ForumController } from './forum.controller';
import { ForumService } from './forum.service';
import { HttpException, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { GetForumPostsDto, CreateReplyDto } from './dtos/forum.dto';
import { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import { mockCreateQuestionDto, mockQuestionResponseDto } from './forum.mock';

describe('ForumController', () => {
  let controller: ForumController;
  let service: ForumService;

  const mockForumService = {
    getForumPosts: jest.fn(),
    createReply: jest.fn(),
    getPostById: jest.fn(),
    create: jest.fn(),
  };

  const mockAuthGuard = {
    canActivate: jest.fn().mockReturnValue(true),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ForumController],
      providers: [
        {
          provide: ForumService,
          useValue: mockForumService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue(mockAuthGuard)
      .compile();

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

  describe('getpost', () => {
    it('should call service with correct params and return result', async () => {
      const query: GetForumPostsDto = {
        take: 10,
        search: 'NestJS',
      } as never;

      const req = { payload: { userId: 'user-123' } } as never;
      const mockResponse = { data: [], nextCursor: null };

      mockForumService.getForumPosts.mockResolvedValue(mockResponse);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const result = await controller.getpost(query, req);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(service.getForumPosts).toHaveBeenCalledWith(query, 'user-123');
      expect(result).toEqual(mockResponse);
    });
  });

  describe('createReply', () => {
    it('should call service with correct params and return reply', async () => {
      const postId = 'post1';
      const req = { payload: { userId: 'user-123' } } as never;
      const data: CreateReplyDto = { text: 'Minha resposta' };

      const mockReply = {
        reply_id: 'r1',
        text: 'Minha resposta',
        is_anonymous: false,
        user_id: 'user-123',
        question_id: 'post1',
        user: { user_id: 'user-123', name: 'User One', profile_picture: null },
      };

      mockForumService.createReply.mockResolvedValue(mockReply);

      const result = await controller.createReply(postId, data, req);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(service.createReply).toHaveBeenCalledWith(
        postId,
        'user-123',
        data,
      );
      expect(result).toEqual(mockReply);
    });

    it('should handle anonymous replies', async () => {
      const postId = 'post2';
      const req = { payload: { userId: 'user-123' } } as never;
      const data: CreateReplyDto = { text: 'Anônimo', is_anonymous: true };

      const mockReply = {
        reply_id: 'r2',
        text: 'Anônimo',
        is_anonymous: true,
        user_id: 'user-123',
        question_id: 'post2',
        user: {
          user_id: 'user-123',
          name: 'User One',
          profile_picture: 'pic.png',
        },
      };

      mockForumService.createReply.mockResolvedValue({
        ...mockReply,
        user: { user_id: null, name: 'Anônimo', profile_picture: null },
      });

      const result = await controller.createReply(postId, data, req);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(service.createReply).toHaveBeenCalledWith(
        postId,
        'user-123',
        data,
      );
      expect(result.user).toEqual({
        user_id: null,
        name: 'Anônimo',
        profile_picture: null,
      });
      expect(result.text).toBe('Anônimo');
    });
  });

  describe('getPostById', () => {
    it('should return a post when service resolves', async () => {
      const postId = 'post1';
      const mockPost = { question_id: 'post1', title: 'Pergunta teste' };

      mockForumService.getPostById.mockResolvedValue(mockPost);

      const result = await controller.getPostById(postId);

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(service.getPostById).toHaveBeenCalledWith(postId);
      expect(result).toEqual(mockPost);
    });

    it('should throw HttpException if service throws a HttpException', async () => {
      const postId = 'post2';
      const error = new HttpException('Não encontrado', HttpStatus.NOT_FOUND);

      mockForumService.getPostById.mockRejectedValue(error);

      await expect(controller.getPostById(postId)).rejects.toThrow(error);
    });

    it('should throw internal server error if service throws unknown error', async () => {
      const postId = 'post3';
      const error = new Error('Erro inesperado');

      mockForumService.getPostById.mockRejectedValue(error);

      await expect(controller.getPostById(postId)).rejects.toThrow(
        new HttpException(
          'Erro interno do servidor.',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });
});
