import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ForumPostsResponse,
  GetForumPostsDto,
  CreateReplyDto,
  NotFoundResponseDto,
  GetPostByIdResponseDto,
} from './dtos/forum.dto';
import { CreateQuestionDto, QuestionResponseDto } from './dtos/question.dto';

@Injectable()
export class ForumService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    createForumDto: CreateQuestionDto,
    userId: string,
  ): Promise<QuestionResponseDto> {
    const existingPost = await this.prisma.question.findFirst({
      where: { title: createForumDto.title },
    });

    if (existingPost) {
      throw new ConflictException('Post already exists.');
    }

    const questionResult = await this.prisma.question.create({
      data: {
        title: createForumDto.title,
        text: createForumDto.text,
        creation_date: new Date(),
        is_anonymous: createForumDto.is_anonymous,
        keywords: createForumDto.keywords,
        user_id: userId,
      },
    });

    return {
      question_id: questionResult.question_id,
      title: questionResult.title,
      text: questionResult.text,
      creation_date: questionResult.creation_date,
      keywords: questionResult.keywords,
      is_anonymous: questionResult.is_anonymous,
      user_id: questionResult.user_id,
    };
  }

  async getForumPosts(
    query: GetForumPostsDto,
    userId?: string,
  ): Promise<ForumPostsResponse> {
    const {
      search,
      filter = 'all',
      keywords,
      orderBy = 'date',
      cursor,
      take = 10,
    } = query;

    // Construindo filtro de forma tipada
    const andConditions: Record<string, unknown>[] = [];

    // Busca por título ou texto
    if (search) {
      andConditions.push({
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { text: { contains: search, mode: 'insensitive' } },
        ],
      });
    }

    // Filtro "minhas publicações"
    if (filter === 'mine' && userId) {
      andConditions.push({ user_id: userId });
    }

    // Filtro por keywords
    if (keywords && keywords.length > 0) {
      andConditions.push({
        OR: keywords.map((keyword) => ({ keywords: { has: keyword } })),
      });
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    // Ordenação
    const order =
      orderBy === 'title'
        ? { title: 'asc' as const }
        : { creation_date: 'desc' as const };

    // Paginação por cursor
    const posts = await this.prisma.question.findMany({
      where,
      orderBy: order,
      take: take + 1,
      skip: cursor ? 1 : 0,
      ...(cursor && { cursor: { question_id: cursor } }),
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            profile_picture: true,
          },
        },
        _count: {
          select: { replies: true },
        },
      },
    });

    const hasNextPage = posts.length > take;
    const nextCursor = hasNextPage ? posts[take].question_id : null;

    return {
      data: posts.slice(0, take),
      nextCursor,
    };
  }

  async createReply(questionId: string, userId: string, data: CreateReplyDto) {
    const { text, is_anonymous = false } = data;

    const questionExists = await this.prisma.question.findUnique({
      where: { question_id: questionId },
    });

    if (!questionExists) {
      throw new HttpException(
        'A pergunta informada não existe.',
        HttpStatus.NOT_FOUND,
      );
    }

    const reply = await this.prisma.reply.create({
      data: {
        text,
        is_anonymous,
        user_id: userId,
        question_id: questionId,
      },
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            profile_picture: true,
          },
        },
      },
    });

    if (data.is_anonymous) {
      const anonymousReply = {
        ...reply,
        user: {
          user_id: null,
          name: 'Anônimo',
          profile_picture: null,
        },
      };
      return anonymousReply;
    }

    return reply;
  }

  async getPostById(postId: string): Promise<GetPostByIdResponseDto> {
    const post = await this.prisma.question.findUnique({
      where: { question_id: postId },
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

    if (!post) {
      const error: NotFoundResponseDto = {
        message: 'Publicação não encontrada.',
        statusCode: HttpStatus.NOT_FOUND,
      };
      throw new HttpException(error, HttpStatus.NOT_FOUND);
    }

    return {
      id: post.question_id,
      title: post.title,
      body: post.text,
      tags: post.keywords,
      created_at: post.creation_date,
      is_anonymous: post.is_anonymous,
      author: post.is_anonymous
        ? { name: 'Anônimo', avatar: null }
        : { name: post.user.name, avatar: post.user.profile_picture },
      replies: post.replies.map((reply) => ({
        id: reply.reply_id,
        content: reply.text,
        created_at: reply.creation_date,
        author: reply.is_anonymous
          ? { name: 'Anônimo', avatar: null }
          : { name: reply.user.name, avatar: reply.user.profile_picture },
      })),
    };
  }
}
