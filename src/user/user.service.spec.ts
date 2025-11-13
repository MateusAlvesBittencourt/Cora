import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';
import { HashService } from '../auth/hash.service';
import { NotFoundException } from '@nestjs/common';

describe('UserService.findById', () => {
  let service: UserService;
  const prisma = {
    user: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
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

    const res = await service.getUserById('u1');
    expect(res.user_id).toBe('u1');
    expect(res.email).toBe('teste@example.com');
  });

  it('throws when user not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.getUserById('not-exist')).rejects.toThrow();
  });
});

describe('UserService.findSpecialists', () => {
  let service: UserService;
  const prisma = {
    user: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: PrismaService, useValue: prisma },
        { provide: HashService, useValue: { hash: jest.fn() } },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('deve retornar especialistas que correspondem à busca', async () => {
    const mockSpecialists = [
      {
        user_id: '1',
        name: 'Dr. João',
        profile_picture: 'url',
        profile: { specialty: 'Cardiologia' },
      },
    ];
    prisma.user.findMany.mockResolvedValue(mockSpecialists);

    const result = await service.findSpecialists('joão');
    expect(result).toHaveLength(1);
    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          user_type: 'specialist',
          OR: [
            { name: { contains: 'joão', mode: 'insensitive' } },
            { profile: { specialty: { contains: 'joão', mode: 'insensitive' } } },
          ],
        },
      }),
    );
  });

  it('deve lançar NotFoundException se nenhum especialista for encontrado', async () => {
    prisma.user.findMany.mockResolvedValue([]);
    await expect(service.findSpecialists('inexistente')).rejects.toThrow(
      NotFoundException,
    );
  });
});
