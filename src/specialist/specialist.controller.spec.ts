import { Test, TestingModule } from '@nestjs/testing';
import { SpecialistController } from './specialist.controller';
import { SpecialistService } from './specialist.service';

describe('SpecialistController', () => {
  let controller: SpecialistController;
  let service: SpecialistService;

  const mockSpecialistService = {
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SpecialistController],
      providers: [
        {
          provide: SpecialistService,
          useValue: mockSpecialistService,
        },
      ],
    }).compile();

    controller = module.get<SpecialistController>(SpecialistController);
    service = module.get<SpecialistService>(SpecialistService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('remove', () => {
    it('should call specialistService.remove with the correct id and return a success message', async () => {
      const specialistId = 'some-uuid';
      const expectedResult = {
        message: `Specialist with ID ${specialistId} deleted successfully`,
      };
      mockSpecialistService.remove.mockResolvedValue(expectedResult);

      const result = await controller.remove(specialistId);

      expect(service.remove).toHaveBeenCalledWith(specialistId);
      expect(result).toEqual(expectedResult);
    });
  });
});
