import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ForumService } from './forum.service';
import { ForumPostsResponse, GetForumPostsDto } from './dtos/forum.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import * as authDto from 'src/auth/dtos/auth.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('forum')
@ApiBearerAuth('Forum')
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
}
