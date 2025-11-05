import { Test, TestingModule } from '@nestjs/testing';
import { ForumService } from './forum.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictException } from '@nestjs/common';
import { mockCreateQuestionDto, mockQuestionResponseDto } from './forum.mock';

describe('ForumService', () => {
  let service: ForumService;

  const mockPrismaService: any = {
    question: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    mockPrismaService.question.findFirst.mockReset();
    mockPrismaService.question.create.mockReset();
    mockPrismaService.$transaction.mockReset();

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

      mockPrismaService.$transaction.mockImplementation(async (cb: any) =>
        cb(mockPrismaService),
      );

      mockPrismaService.question.create.mockResolvedValue(
        mockQuestionResponseDto,
      );

      const result = await service.create(mockCreateQuestionDto, userId);

      expect(result).toEqual(mockQuestionResponseDto);
      expect(mockPrismaService.question.findFirst).toHaveBeenCalledWith({
        where: { title: mockCreateQuestionDto.title },
      });
      expect(mockPrismaService.$transaction).toHaveBeenCalled();
      expect(mockPrismaService.question.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          title: mockCreateQuestionDto.title,
          text: mockCreateQuestionDto.text,
          is_anonymous: mockCreateQuestionDto.is_anonymous,
          keywords: mockCreateQuestionDto.keywords,
          user_id: userId,
        }),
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
      expect(mockPrismaService.$transaction).not.toHaveBeenCalled();
    });

    it('propagates errors thrown during transaction', async () => {
      mockPrismaService.question.findFirst.mockResolvedValue(null);

      mockPrismaService.$transaction.mockRejectedValue(
        new Error('DB transaction failed'),
      );

      await expect(
        service.create(mockCreateQuestionDto, userId),
      ).rejects.toThrow('DB transaction failed');

      expect(mockPrismaService.question.findFirst).toHaveBeenCalled();
      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });
  });
});
