import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  CreateReplyDto,
  ForumPostsResponse,
  GetForumPostsDto,
  GetPostByIdResponseDto,
} from './dtos/forum.dto';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserType } from '../user/enum/user-type-enum';
import { ForumService } from './forum.service';
import { CreateQuestionDto, QuestionResponseDto } from './dtos/question.dto';
import { IsPublic } from '../auth/decorators/isPublic.decorator';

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

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.PARENT, UserType.SPECIALIST, UserType.ADMIN)
  @Get()
  async getpost(
    @Query() query: GetForumPostsDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<ForumPostsResponse> {
    return this.forumService.getForumPosts(query, req.payload.userId);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.PARENT, UserType.SPECIALIST, UserType.ADMIN)
  @Post('posts/:postId/replies')
  async createReply(
    @Param('postId') postId: string,
    @Body() data: CreateReplyDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.payload.userId;
    return this.forumService.createReply(postId, userId, data);
  }

  @Get('posts/:postId')
  @IsPublic()
  async getPostById(
    @Param('postId') postId: string,
  ): Promise<GetPostByIdResponseDto> {
    return await this.forumService.getPostById(postId);
  }
}
