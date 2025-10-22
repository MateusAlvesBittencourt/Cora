import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { ForumService } from './forum.service';
import { CreateForumDto } from './dtos/create-forum.dto';
import type { AuthenticatedRequest } from 'src/auth/dtos/auth.dto';

@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @Post('posts')
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createForumDto: CreateForumDto
  ) {
    return this.forumService.create(createForumDto, req.payload.userId);

  }
}
