import { Controller, Param, Delete } from '@nestjs/common';
import { SpecialistService } from './specialist.service';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Specialist')
@ApiBearerAuth('Authorization')
@Controller('specialist')
export class SpecialistController {
  constructor(private readonly specialistService: SpecialistService) {}

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.specialistService.remove(id);
  }
}
