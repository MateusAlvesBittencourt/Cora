/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { ForumService } from './forum.service';
import { PrismaService } from '../prisma/prisma.service';
import { GetForumPostsDto } from './dtos/forum.dto';
import { mockCreateQuestionDto, mockQuestionResponseDto } from './forum.mock';
import { ConflictException } from '@nestjs/common';

describe('ForumService', () => {
  let service: ForumService;
  let prisma: PrismaService;

  const mockPrismaService = {
    question: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    reply: {
      create: jest.fn(),
    },
    $queryRaw: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ForumService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ForumService>(ForumService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const userId = 'test-user-id';

    it('creates a forum question when none exists', async () => {
      mockPrismaService.question.findFirst.mockResolvedValue(null);

      mockPrismaService.question.create.mockResolvedValue(
        mockQuestionResponseDto,
      );

      const result = await service.create(mockCreateQuestionDto, userId);

      expect(result).toEqual(mockQuestionResponseDto);
      expect(mockPrismaService.question.findFirst).toHaveBeenCalledWith({
        where: { title: mockCreateQuestionDto.title },
      });
    });

    it('throws ConflictException when a question with same title exists', async () => {
      mockPrismaService.question.findFirst.mockResolvedValue({
        question_id: 'existing-id',
        title: mockCreateQuestionDto.title,
      });

      await expect(
        service.create(mockCreateQuestionDto, userId),
      ).rejects.toBeInstanceOf(ConflictException);

      expect(mockPrismaService.question.findFirst).toHaveBeenCalledWith({
        where: { title: mockCreateQuestionDto.title },
      });
    });

    it('propagates errors thrown during transaction', async () => {
      mockPrismaService.question.findFirst.mockResolvedValue(null);
      mockPrismaService.question.create.mockRejectedValue(
        new Error('DB transaction failed'),
      );

      await expect(
        service.create(mockCreateQuestionDto, userId),
      ).rejects.toThrow('DB transaction failed');

      expect(mockPrismaService.question.findFirst).toHaveBeenCalled();
    });
  });

  describe('getForumPosts', () => {
    it('should return posts with nextCursor when more than take', async () => {
      const mockPosts = Array.from({ length: 11 }).map((_, i) => ({
        question_id: `id${i}`,
        title: `Post ${i}`,
        text: `Content ${i}`,
        creation_date: new Date(),
        user_id: 'user1',
        user: { user_id: 'user1', name: 'User One', profile_picture: null },
        keywords: ['test'],
        _count: { replies: 0 },
      }));

      (prisma.question.findMany as jest.Mock).mockResolvedValue(mockPosts);

      const query: GetForumPostsDto = { take: 10 };
      const result = await service.getForumPosts(query, 'user1');

      expect(result.data.length).toBe(10);
      expect(result.nextCursor).toBe('id10');
      expect(prisma.question.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 11,
          orderBy: { creation_date: 'desc' },
        }),
      );
    });

    it('should apply search and keyword filters', async () => {
      (prisma.question.findMany as jest.Mock).mockResolvedValue([]);

      const query: GetForumPostsDto = {
        search: 'test',
        filter: 'mine',
        keywords: ['nestjs'],
        take: 5,
      };

      await service.getForumPosts(query, 'user1');

      expect(prisma.question.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            AND: expect.arrayContaining([
              expect.objectContaining({
                OR: [
                  { title: { contains: 'test', mode: 'insensitive' } },
                  { text: { contains: 'test', mode: 'insensitive' } },
                ],
              }),
              expect.objectContaining({ user_id: 'user1' }),
              expect.objectContaining({
                OR: [{ keywords: { has: 'nestjs' } }],
              }),
            ]),
          },
        }),
      );
    });

    it('should return empty data when no posts', async () => {
      (prisma.question.findMany as jest.Mock).mockResolvedValue([]);

      const query: GetForumPostsDto = { take: 5 };
      const result = await service.getForumPosts(query);

      expect(result.data).toEqual([]);
      expect(result.nextCursor).toBeNull();
    });

    it('should respect cursor for pagination', async () => {
      const mockPosts = Array.from({ length: 5 }).map((_, i) => ({
        question_id: `id${i}`,
        title: `Post ${i}`,
        text: `Content ${i}`,
        creation_date: new Date(),
        user_id: 'user1',
        user: { user_id: 'user1', name: 'User One', profile_picture: null },
        keywords: ['test'],
        _count: { replies: 0 },
      }));

      (prisma.question.findMany as jest.Mock).mockResolvedValue(mockPosts);

      const query: GetForumPostsDto = { take: 5, cursor: 'id2' };
      await service.getForumPosts(query, 'user1');

      expect(prisma.question.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 1,
          cursor: { question_id: 'id2' },
        }),
      );
    });
  });

  describe('createReply', () => {
    it('should create a reply for an existing question', async () => {
      (prisma.question.findUnique as jest.Mock).mockResolvedValue({
        question_id: 'q1',
        title: 'Pergunta teste',
      });

      const mockReply = {
        reply_id: 'r1',
        text: 'Minha resposta',
        is_anonymous: false,
        user_id: 'user1',
        question_id: 'q1',
        user: {
          user_id: 'user1',
          name: 'User One',
          profile_picture: null,
        },
      };

      (prisma.reply.create as jest.Mock).mockResolvedValue(mockReply);

      const result = await service.createReply('q1', 'user1', {
        text: 'Minha resposta',
      });

      expect(prisma.question.findUnique).toHaveBeenCalledWith({
        where: { question_id: 'q1' },
      });
      expect(prisma.reply.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            text: 'Minha resposta',
            user_id: 'user1',
            question_id: 'q1',
            is_anonymous: false,
          }),
        }),
      );
      expect(result).toEqual(mockReply);
    });

    it('should create an anonymous reply when is_anonymous = true', async () => {
      (prisma.question.findUnique as jest.Mock).mockResolvedValue({
        question_id: 'q1',
      });

      const mockReply = {
        reply_id: 'r2',
        text: 'Resposta anônima',
        is_anonymous: true,
        user_id: 'user1',
        question_id: 'q1',
        user: {
          user_id: 'user1',
          name: 'User One',
          profile_picture: 'pic.png',
        },
      };

      (prisma.reply.create as jest.Mock).mockResolvedValue(mockReply);

      const result = await service.createReply('q1', 'user1', {
        text: 'Resposta anônima',
        is_anonymous: true,
      });

      expect(result.user).toEqual({
        user_id: null,
        name: 'Anônimo',
        profile_picture: null,
      });
      expect(result.text).toBe('Resposta anônima');
    });

    it('should throw if question does not exist', async () => {
      (prisma.question.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.createReply('q999', 'user1', { text: 'teste' }),
      ).rejects.toThrow('A pergunta informada não existe.');
    });
  });

  describe('getPostById', () => {
    it('should return a post with replies and correct mapping', async () => {
      const mockPost = {
        question_id: 'q1',
        title: 'Post Teste',
        text: 'Conteúdo do post',
        creation_date: new Date(),
        keywords: ['nestjs', 'forum'],
        is_anonymous: false,
        user: {
          user_id: 'u1',
          name: 'User One',
          profile_picture: 'pic.png',
        },
        replies: [
          {
            reply_id: 'r1',
            text: 'Primeira resposta',
            creation_date: new Date(),
            is_anonymous: false,
            user: {
              user_id: 'u2',
              name: 'User Two',
              profile_picture: 'avatar2.png',
            },
          },
          {
            reply_id: 'r2',
            text: 'Resposta anônima',
            creation_date: new Date(),
            is_anonymous: true,
            user: {
              user_id: 'u3',
              name: 'User Three',
              profile_picture: 'avatar3.png',
            },
          },
        ],
      };

      (prisma.question.findUnique as jest.Mock).mockResolvedValue(mockPost);

      const result = await service.getPostById('q1');

      expect(prisma.question.findUnique).toHaveBeenCalledWith({
        where: { question_id: 'q1' },
        include: {
          user: {
            select: {
              user_id: true,
              name: true,
              profile_picture: true,
            },
          },
          replies: {
            orderBy: { creation_date: 'asc' },
            include: {
              user: {
                select: {
                  user_id: true,
                  name: true,
                  profile_picture: true,
                },
              },
            },
          },
        },
      });

      expect(result).toEqual({
        id: 'q1',
        title: 'Post Teste',
        body: 'Conteúdo do post',
        tags: ['nestjs', 'forum'],
        created_at: mockPost.creation_date,
        is_anonymous: false,
        author: { name: 'User One', avatar: 'pic.png' },
        replies: [
          {
            id: 'r1',
            content: 'Primeira resposta',
            created_at: mockPost.replies[0].creation_date,
            author: { name: 'User Two', avatar: 'avatar2.png' },
          },
          {
            id: 'r2',
            content: 'Resposta anônima',
            created_at: mockPost.replies[1].creation_date,
            author: { name: 'Anônimo', avatar: null },
          },
        ],
      });
    });

    it('should handle anonymous post author correctly', async () => {
      const mockPost = {
        question_id: 'q2',
        title: 'Post Anônimo',
        text: 'Texto do post',
        creation_date: new Date(),
        keywords: ['test'],
        is_anonymous: true,
        user: {
          user_id: 'u9',
          name: 'User Nine',
          profile_picture: 'pic9.png',
        },
        replies: [],
      };

      (prisma.question.findUnique as jest.Mock).mockResolvedValue(mockPost);

      const result = await service.getPostById('q2');

      expect(result.author).toEqual({
        name: 'Anônimo',
        avatar: null,
      });
    });

    it('should throw HttpException when post is not found', async () => {
      (prisma.question.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getPostById('not-found-id')).rejects.toMatchObject({
        response: {
          message: 'Publicação não encontrada.',
          statusCode: 404,
        },
        status: 404,
      });
    });
  });
});
