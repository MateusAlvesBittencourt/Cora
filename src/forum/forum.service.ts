import { ConflictException, Injectable } from '@nestjs/common';
import { CreateQuestionDto, QuestionResponseDto } from './dtos/question.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ForumService {
  constructor(private prisma: PrismaService) {}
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
}
