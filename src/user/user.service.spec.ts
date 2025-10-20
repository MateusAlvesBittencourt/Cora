import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';
import { HashService } from '../auth/hash.service';

describe('UserService.findById', () => {
  let service: UserService;
  let prisma: Partial<Record<string, jest.Mock>> & any;

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: PrismaService, useValue: prisma },
        { provide: HashService, useValue: { hash: jest.fn() } },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('returns user data for owner', async () => {
    const fake = {
      user_id: 'u1',
      name: 'Test',
      email: 'teste@example.com',
      user_type: 'parent',
      profile_picture: '',
      children: [],
      profile: null,
    };
    prisma.user.findUnique.mockResolvedValue(fake);

    const res = await service.getUserById('u1', 'u1');
    expect(res.user_id).toBe('u1');
    expect(res.email).toBe('teste@example.com');
  });

  it('throws when requester is not owner', async () => {
    await expect(service.getUserById('u1', 'other')).rejects.toThrow();
  });

  it('throws when user not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(
      service.getUserById('not-exist', 'not-exist'),
    ).rejects.toThrow();
  });
});
