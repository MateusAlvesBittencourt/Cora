import { Controller, Post, Body, Req } from '@nestjs/common';
import { ForumService } from './forum.service';
import { CreateQuestionDto, QuestionResponseDto } from './dtos/question.dto';
import type { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Forum')
@ApiBearerAuth('Authorization')
@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @UseGuards(AuthGuard)
  @Post('posts')
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createForumDto: CreateQuestionDto,
  ): Promise<QuestionResponseDto> {
    return this.forumService.create(createForumDto, req.payload.userId);
  }
}
