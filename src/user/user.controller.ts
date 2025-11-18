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
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import {
  ChildResponseDto,
  CreateUserDto,
  UpdateSpecialistProfileDto,
  SpecialistResponseDto,
  SpecialistUserResponseDto,
  UpdateChildrenDto,
  UpdateUserDto,
  UserResponseDto,
} from './dtos/user.dto';
import { IsPublic } from '../auth/decorators/isPublic.decorator';
import { UserCreationGuard } from './guards/user-creation.guard';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/dtos/auth.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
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
  @Get(':id')
  async getUserById(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<UserResponseDto | SpecialistUserResponseDto> {
    return await this.userService.getUserById(id, req.payload.userId);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.PARENT)
  @Patch('/children')
  @HttpCode(HttpStatus.OK)
  async updateChildren(
    @Req() req: AuthenticatedRequest,
    @Body() updateChildrenDto: UpdateChildrenDto,
  ): Promise<ChildResponseDto[]> {
    return await this.userService.updateChildren(
      req.payload.userId,
      updateChildrenDto,
    );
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
