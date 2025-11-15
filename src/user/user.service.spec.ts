import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';
import { HashService } from '../auth/hash.service';
import {
  mockDbUserParent,
  mockDbUserSpecialist,
  mockUpdateUserDto,
} from './user.mocks';
import { User } from '@prisma/client';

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

describe('UserService.updateUser', () => {
  let service: UserService;
  let prisma: {
    user: {
      findUnique: jest.Mock<Promise<User | null>, [any]>;
      update: jest.Mock<Promise<User>, [any]>;
    };
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn<Promise<User | null>, [any]>(),
        update: jest.fn<Promise<User>, [any]>(),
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

  it('atualiza o usuário com sucesso', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce(mockDbUserParent)
      .mockResolvedValueOnce(null);

    const updatedMock = {
      ...mockDbUserParent,
      name: mockUpdateUserDto.name ?? mockDbUserParent.name,
      email: mockUpdateUserDto.email ?? mockDbUserParent.email,
      profile_picture:
        mockUpdateUserDto.profile_picture ?? mockDbUserParent.profile_picture,
    };

    prisma.user.update.mockResolvedValue(updatedMock);

    const result = await service.updateUser(
      mockDbUserParent.user_id,
      mockUpdateUserDto,
    );

    expect(prisma.user.findUnique).toHaveBeenCalledTimes(2);
    expect(prisma.user.update).toHaveBeenCalledTimes(1);
    expect(result.email).toBe(mockUpdateUserDto.email);
    expect(result.name).toBe(mockUpdateUserDto.name);
  });

  it('lança erro se usuário não existir', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.updateUser('not-found', mockUpdateUserDto),
    ).rejects.toThrow('Usuário não encontrado.');
  });

  it('lança erro se o email já estiver em uso', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce(mockDbUserParent)
      .mockResolvedValueOnce(mockDbUserSpecialist);

    await expect(
      service.updateUser(mockDbUserParent.user_id, mockUpdateUserDto),
    ).rejects.toThrow('Email já está em uso.');
  });

  it('não verifica email se o email não mudou', async () => {
    const dtoSemMudarEmail = {
      ...mockUpdateUserDto,
      email: mockDbUserParent.email,
    };

    prisma.user.findUnique.mockResolvedValue(mockDbUserParent);

    prisma.user.update.mockResolvedValue({
      ...mockDbUserParent,
      name: dtoSemMudarEmail.name ?? mockDbUserParent.name,
    });

    const result = await service.updateUser(
      mockDbUserParent.user_id,
      dtoSemMudarEmail,
    );

    expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
    expect(result.name).toBe(dtoSemMudarEmail.name);
  });
});
