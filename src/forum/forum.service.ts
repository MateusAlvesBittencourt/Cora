import { ConflictException, Injectable } from '@nestjs/common';
import { CreateQuestionDto} from 'src/forum/dtos/create-forum.dto';
import { PrismaService } from '../prisma/prisma.service';
import { dateTimestampProvider } from 'rxjs/internal/scheduler/dateTimestampProvider';

@Injectable()
export class ForumService {
  constructor(
      private prisma: PrismaService,
    ) {}
  async create(createForumDto: CreateQuestionDto, userId: string): Promise<any> {


    const {...question} = createForumDto;

    const existingPost = await this.prisma.question.findFirst({
          where: { title: question.title },
        });
        if (existingPost) {
          throw new ConflictException('Post already exists.');
        }

    const result = await this.prisma.$transaction(async (prisma) => {
      const questionResult = await prisma.question.create({
        data: {
          title: question.title,
          text: question.text,
          creation_date: new Date(),
          is_anonymous: question.is_anonymous,
          keywords: question.keywords,
          user_id: userId,
        },
      });
      return questionResult;
    });
    return result;
  }
}

