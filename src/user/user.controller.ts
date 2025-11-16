import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Req,
  Patch,
  Param,
  ForbiddenException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import {
  CreateUserDto,
  UpdateSpecialistProfileDto,
  UserResponseDto,
} from './dtos/user.dto';
import { IsPublic } from '../auth/decorators/isPublic.decorator';
import { UserCreationGuard } from './guards/user-creation.guard';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import { UserType } from './enum/user-type-enum';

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
  @Patch('/specialists/:id')
  async updateSpecialistProfile(
    @Param('id') specialistId: string,
    @Body() body: UpdateSpecialistProfileDto,
    @Req() req: AuthenticatedRequest,
  ) {
    if ((req.payload.userType as UserType) !== UserType.ADMIN) {
      throw new ForbiddenException(
        'Acesso negado: apenas administradores podem editar especialistas',
      );
    }

    return await this.userService.updateSpecialistProfile(specialistId, body);
  }
}
