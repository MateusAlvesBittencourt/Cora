import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';
import { HashService } from '../auth/hash.service';
import { UserResponseDto, SpecialistUserResponseDto } from './dtos/user.dto';

describe('UserService.findById', () => {
  let service: UserService;
  let prisma: { user: { findUnique: jest.Mock } };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: PrismaService,
          useValue: prisma as unknown as PrismaService,
        },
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
    const res = (await service.getUserById('u1', 'u1')) as UserResponseDto;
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

  it('returns specialist-shaped response when user is specialist', async () => {
    const fakeSpecialist = {
      user_id: 's1',
      name: 'Spec',
      email: 'spec@example.com',
      user_type: 'specialist',
      profile_picture: 'http://img',
      children: [],
      profile: {
        specialist_id: 's1',
        specialty: 'Psicologia Infantil',
        description: 'Experienced',
        council_number: 'CRP 12345',
      },
    };

    prisma.user.findUnique.mockResolvedValue(fakeSpecialist);
    const res = (await service.getUserById(
      's1',
      's1',
    )) as SpecialistUserResponseDto;
    expect(res.user_type).toBe('specialist');
    expect(res.specialist_profile).toBeDefined();
    expect(res.specialist_profile.specialty).toBe('Psicologia Infantil');
  });
});
