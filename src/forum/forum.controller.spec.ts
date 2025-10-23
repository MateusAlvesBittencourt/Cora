import { Test, TestingModule } from '@nestjs/testing';
import { ForumController } from './forum.controller';
import { ForumService } from './forum.service';
import { AuthGuard } from 'src/auth/auth.guard';
import { GetForumPostsDto } from './dtos/forum.dto';

describe('ForumController', () => {
  let controller: ForumController;
  let service: ForumService;

  const mockForumService = {
    getForumPosts: jest.fn(),
  };

  const mockAuthGuard = jest.fn().mockImplementation(() => true);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ForumController],
      providers: [
        {
          provide: ForumService,
          useValue: mockForumService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue(mockAuthGuard)
      .compile();

    controller = module.get<ForumController>(ForumController);
    service = module.get<ForumService>(ForumService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('deve chamar o service com os parâmetros corretos e retornar o resultado', async () => {
    const query: GetForumPostsDto = {
      search: 'NestJS',
      page: 1,
      size: 10,
    } as never;
    const req = { payload: { userId: 'user-123' } } as never;
    const mockResponse = { posts: [], total: 0 };

    mockForumService.getForumPosts.mockResolvedValue(mockResponse);

    const result = await controller.getpost(query, req);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.getForumPosts).toHaveBeenCalledWith(query, 'user-123');
    expect(result).toEqual(mockResponse);
  });
});
