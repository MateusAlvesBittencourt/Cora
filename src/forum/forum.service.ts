import { ConflictException, Injectable } from '@nestjs/common';
import { CreateQuestionDto, QuestionResponseDto} from 'src/forum/dtos/create-forum.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ForumService {
  constructor(
      private prisma: PrismaService,
    ) {}
  async create(createForumDto: CreateQuestionDto, userId: string): Promise<QuestionResponseDto> {


    const {...question} = createForumDto;

    const existingPost = await this.prisma.question.findFirst({
          where: { title: question.title },
        });
        if (existingPost) {
          throw new ConflictException('Post already exists.');
        }

      const questionResult = await this.prisma.question.create({
        data: {
          title: question.title,
          text: question.text,
          creation_date: new Date(),
          is_anonymous: question.is_anonymous,
          keywords: question.keywords,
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
    } as QuestionResponseDto;
  }
}

