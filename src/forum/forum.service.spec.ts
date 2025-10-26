/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { ForumService } from './forum.service';
import { PrismaService } from '../prisma/prisma.service';
import { GetForumPostsDto } from './dtos/forum.dto';

describe('ForumService', () => {
  let service: ForumService;
  let prisma: PrismaService;

  const mockPrismaService = {
    question: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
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
});
