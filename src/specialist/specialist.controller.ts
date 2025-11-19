import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
  UseGuards,
  Delete,
  Param,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { SpecialistService } from './specialist.service';
import { SpecialistResponseDto } from './dtos/specialist.dto';
import { RolesGuard } from '../auth/roles.guard';
import { AuthGuard } from '../auth/auth.guard';
import { UserType } from '../user/enum/user-type-enum';
import { Roles } from '../auth/decorators/roles.decorator';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

@ApiTags('Specialist')
@ApiBearerAuth('Authorization')
@Controller('specialists')
export class SpecialistController {
  constructor(private readonly specialistService: SpecialistService) { }

  @UseGuards(AuthGuard)
  @Get()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'name', required: false, type: String })
  @ApiQuery({ name: 'specialty', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Lista de especialistas retornada com sucesso.',
    type: [SpecialistResponseDto],
  })
  @ApiResponse({ status: 204, description: 'Nenhum especialista encontrado.' })
  async getSpecialists(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('name') name?: string,
    @Query('specialty') specialty?: string,
  ): Promise<SpecialistResponseDto[]> {
    const parsedPage = Number.parseInt(page, 10);
    const parsedLimit = Number.parseInt(limit, 10);

    const pageNum = Math.max(
      DEFAULT_PAGE,
      Number.isNaN(parsedPage) ? DEFAULT_PAGE : parsedPage,
    );
    const limitNum = Math.max(
      DEFAULT_LIMIT,
      Number.isNaN(parsedLimit) ? DEFAULT_LIMIT : parsedLimit,
    );

    const specialists = await this.specialistService.getActiveSpecialists(
      pageNum,
      limitNum,
      name,
      specialty,
    );

    if (specialists.length === 0) {
      throw new HttpException('No specialist found', HttpStatus.NO_CONTENT);
    }

    return specialists;
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  @Get(':id')
  getSpecialistById(@Param('id') id: string): Promise<SpecialistResponseDto> {
    return this.specialistService.getSpecialistById(id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string): Promise<{ message: string }> {
    return this.specialistService.removeSpecialist(id);
  }
}
