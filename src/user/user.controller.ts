import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Req,
  Patch,
  Param,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto, UserResponseDto, UpdateUserDto } from './dtos/user.dto';
import { IsPublic } from '../auth/decorators/isPublic.decorator';
import { UserCreationGuard } from './guards/user-creation.guard';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/dtos/auth.dto';

@ApiTags('User')
@ApiBearerAuth('Authorization')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @IsPublic()
  @Post('/seed')
  async seedDatabase(): Promise<string> {
    return await this.userService.runSeed();
  }

  @IsPublic()
  @Post('/create')
  @UseGuards(UserCreationGuard)
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return await this.userService.create(createUserDto);
  }

  @UseGuards(AuthGuard)
  @Get()
  async getUserById(
    @Req() req: AuthenticatedRequest,
  ): Promise<UserResponseDto> {
    return await this.userService.getUserById(req.payload.userId);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  async updateUser(
    @Param('id') targetId: string,
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    await this.userService.validateUpdateUser(req.payload.userId, targetId);

    return this.userService.updateUser(targetId, dto);
  }
}
