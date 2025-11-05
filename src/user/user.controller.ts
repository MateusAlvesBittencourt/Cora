import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  UseGuards,
  Req,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiResponse } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto, UserResponseDto } from './dtos/user.dto';
import { IsPublic } from 'src/auth/decorators/isPublic.decorator';
import { UserCreationGuard } from './guards/user-creation.guard';
import { AuthGuard } from 'src/auth/auth.guard';
import type { AuthenticatedRequest } from 'src/auth/dtos/auth.dto';
import {
  UpdateChildrenDto,
  ChildResponseDto,
} from './dtos/update-children.dto';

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
  @Patch('/:id/children')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: 200,
    description: 'Filhos atualizados com sucesso',
    type: [ChildResponseDto],
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 404,
    description: 'Usuário não encontrado',
  })
  async updateChildren(
    @Param('id') userId: string,
    @Body() updateChildrenDto: UpdateChildrenDto,
  ): Promise<ChildResponseDto[]> {
    return await this.userService.updateChildren(userId, updateChildrenDto);
  }
}
