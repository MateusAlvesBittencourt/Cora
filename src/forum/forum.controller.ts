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
import { ForumService, ForumPostsResponse } from './forum.service';
import { CreateReplyDto, GetForumPostsDto } from './dtos/forum.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import * as authDto from 'src/auth/dtos/auth.dto';

@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @UseGuards(AuthGuard)
  @Get()
  async getpost(
    @Query() query: GetForumPostsDto,
    @Req() req: authDto.AuthenticatedRequest,
  ): Promise<ForumPostsResponse> {
    return this.forumService.getForumPosts(query, req.payload.userId);
  }

  @UseGuards(AuthGuard)
  @Post('posts/:postId/replies')
  async createReply(
    @Param('postId') postId: string,
    @Body() data: CreateReplyDto,
    @Req() req: authDto.AuthenticatedRequest,
  ) {
    const userId = req.payload.userId;
    return this.forumService.createReply(postId, userId, data);
  }
}
