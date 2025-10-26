import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ForumService } from './forum.service';
import { ForumPostsResponse, GetForumPostsDto } from './dtos/forum.dto';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserType } from '../user/enum/user-type-enum';

@ApiTags('Forum')
@ApiBearerAuth('Authorization')
@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.PARENT, UserType.SPECIALIST, UserType.ADMIN)
  @Get()
  async getpost(
    @Query() query: GetForumPostsDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<ForumPostsResponse> {
    // eslint-disable-next-line no-console
    console.log('ForumController.getpost called', {
      query,
      userId: req.payload.userId,
    });
    return this.forumService.getForumPosts(query, req.payload.userId);
  }
}
