import { ConflictException, Injectable } from '@nestjs/common';
import { CreateForumDto, ForumResponseDto } from './dto/create-forum.dto';
import { UpdateForumDto } from './dto/update-forum.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { dateTimestampProvider } from 'rxjs/internal/scheduler/dateTimestampProvider';

@Injectable()
export class ForumService {
  constructor(
      private prisma: PrismaService,
    ) {}
  async create(createForumDto: CreateForumDto, userId: string): Promise<ForumResponseDto> {
  

    const {...question} = createForumDto;

    const existingPost = await this.prisma.question.findUnique({
          where: { text: question.text },
        });
        if (existingPost) {
          throw new ConflictException('Post already exists.');
        }
    
    const result = await this.prisma.$transaction(async (prisma) => {
      const questionResult = await prisma.question.create({
        data: {
          title: question.title,
          text: question.text,
          creation_date: new Date(dateTimestampProvider.now()),
          is_anonymous: question.is_anonymous,
          keywords: question.keywords,
          userId: userId,
        },
      });
      return questionResult;
    });
    return result;
  };
}

