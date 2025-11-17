import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Req,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiParam } from '@nestjs/swagger';
import { UserService } from './user.service';
import {
  CreateUserDto,
  UserResponseDto,
  SpecialistResponseDto,
} from './dtos/user.dto';
import { IsPublic } from '../auth/decorators/isPublic.decorator';
import { UserCreationGuard } from './guards/user-creation.guard';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from 'src/auth/dtos/auth.dto';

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
  @Get('specialist/:search')
  @ApiParam({
    name: 'search',
    description: 'Termo de busca (mínimo 2 caracteres)',
    example: 'Psicologia',
  })
  async findSpecialists(
    @Param('search') search: string,
  ): Promise<SpecialistResponseDto[]> {
    const MIN_SEARCH_LENGTH = 2;
    const trimmedSearch = search.trim();

    if (!trimmedSearch || trimmedSearch.length < MIN_SEARCH_LENGTH) {
      throw new BadRequestException(
        'O parâmetro de busca deve ter pelo menos 2 caracteres.',
      );
    }

    return this.userService.findSpecialists(trimmedSearch);
  }
}
