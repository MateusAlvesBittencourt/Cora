/* eslint-disable no-magic-numbers */
import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';
import { HashService } from '../auth/hash.service';
import { UserType } from './enum/user-type-enum';
import { SpecialistUserResponseDto } from './dtos/user.dto';

import { mockParentUser, mockAdminUser, mockSpecialistUser } from './user.mock';

describe('UserService.getUserById', () => {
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
        {
          provide: HashService,
          useValue: {
            hash: jest.fn().mockResolvedValue('hashed-value'),
            compare: jest.fn().mockResolvedValue(true),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns user data for owner (self-request)', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(mockParentUser);
    prisma.user.findUnique.mockResolvedValueOnce(mockParentUser);

    const res = await service.getUserById('u1', 'u1');

    expect(res.user_id).toBe('u1');
    expect(res.email).toBe('parent@example.com');
    expect(prisma.user.findUnique).toHaveBeenCalledTimes(2);
    expect(prisma.user.findUnique).toHaveBeenNthCalledWith(1, {
      where: { user_id: 'u1' },
      select: { user_type: true },
    });
    expect(prisma.user.findUnique).toHaveBeenNthCalledWith(2, {
      where: { user_id: 'u1' },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      include: expect.any(Object),
    });
  });

  it('throws ForbiddenException when admin requests a non-specialist user', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(mockAdminUser);
    prisma.user.findUnique.mockResolvedValueOnce(mockParentUser);

    await expect(service.getUserById('u1', 'admin1')).rejects.toThrow(
      ForbiddenException,
    );

    expect(prisma.user.findUnique).toHaveBeenCalledTimes(2);
  });

  it('allows admin to fetch a specialist user', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(mockAdminUser);
    prisma.user.findUnique.mockResolvedValueOnce(mockSpecialistUser);

    const res = (await service.getUserById(
      's1',
      'admin1',
    )) as SpecialistUserResponseDto;

    expect(res.user_type).toBe(UserType.SPECIALIST);
    expect(res.specialist_profile).toBeDefined();
    expect(res.specialist_profile.specialty).toBe('Psicologia Infantil');
    expect(prisma.user.findUnique).toHaveBeenCalledTimes(2);
  });

  it('returns specialist-shaped response when user is specialist (self-request)', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(mockSpecialistUser);
    prisma.user.findUnique.mockResolvedValueOnce(mockSpecialistUser);

    const res = (await service.getUserById(
      's1',
      's1',
    )) as SpecialistUserResponseDto;

    expect(res.user_type).toBe(UserType.SPECIALIST);
    expect(res.specialist_profile).toBeDefined();
    expect(res.specialist_profile.specialty).toBe('Psicologia Infantil');
    expect(prisma.user.findUnique).toHaveBeenCalledTimes(2);
  });

  it('throws ForbiddenException when non-admin requests other user', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(mockParentUser);

    await expect(service.getUserById('s1', 'u1')).rejects.toThrow(
      ForbiddenException,
    );

    expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { user_id: 'u1' },
      select: { user_type: true },
    });
  });

  it('throws ForbiddenException when requester user not found', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.getUserById('u1', 'non-existing-requester'),
    ).rejects.toThrow(ForbiddenException);

    expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
  });

  it('throws NotFoundException when target user not found (as admin)', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(mockAdminUser);
    prisma.user.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.getUserById('non-existing-target', 'admin1'),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.user.findUnique).toHaveBeenCalledTimes(2);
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
        profile: {
          specialty: 'Cardiologia',
          council_number: 'CRM-123',
          description: 'Especialista em cardiologia',
        },
      },
    ];
    prisma.user.findMany.mockResolvedValue(mockSpecialists);

    const result = await service.findSpecialists('joão');
    expect(result).toHaveLength(1);
    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          user_type: 'specialist',
          profile: {
            isNot: null,
          },
          OR: [
            { name: { contains: 'joão', mode: 'insensitive' } },
            {
              profile: { specialty: { contains: 'joão', mode: 'insensitive' } },
            },
          ],
        },
        include: {
          profile: true,
        },
        orderBy: {
          name: 'asc',
        },
        take: 50,
      }),
    );
  });

  it('deve retornar array vazio se nenhum especialista for encontrado', async () => {
    prisma.user.findMany.mockResolvedValue([]);
    const result = await service.findSpecialists('inexistente');
    expect(result).toEqual([]);
  });
});
