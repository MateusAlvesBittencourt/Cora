import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';
import { HashService } from '../auth/hash.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { UpdateChildrenDto } from './dtos/update-children.dto';

describe('UserService.findById', () => {
  let service: UserService;
  const prisma = {
    user: {
      findUnique: jest.fn(),
    },
    child: {
      findMany: jest.fn(),
      deleteMany: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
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
    jest.clearAllMocks();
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

describe('UserService - updateChildren (US09)', () => {
  let service: UserService;
  const prisma = {
    user: {
      findUnique: jest.fn(),
    },
    child: {
      findMany: jest.fn(),
      deleteMany: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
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
    jest.clearAllMocks();
  });

  const userId = 'user-123';
  const MULTIPLE_CHILDREN_COUNT = 2;
  const MULTIPLE_OPERATIONS_COUNT = 3;

  describe('Validações', () => {
    it('deve lançar NotFoundException quando usuário não existe', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const dto: UpdateChildrenDto = {
        children: [
          {
            name: 'João',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
        ],
      };

      await expect(service.updateChildren(userId, dto)).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { user_id: userId },
      });
    });

    it('deve lançar BadRequestException para data inválida (formato)', async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: userId });

      const dto: UpdateChildrenDto = {
        children: [
          {
            name: 'João',
            birth_date: 'invalid-date',
            age_group: '5-7',
          },
        ],
      };

      await expect(service.updateChildren(userId, dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('deve lançar BadRequestException para data no futuro', async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: userId });

      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString().split('T')[0];

      const dto: UpdateChildrenDto = {
        children: [
          {
            name: 'João',
            birth_date: futureDateStr,
            age_group: '5-7',
          },
        ],
      };

      await expect(service.updateChildren(userId, dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('deve lançar BadRequestException para nome vazio', async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: userId });

      const dto: UpdateChildrenDto = {
        children: [
          {
            name: '',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
        ],
      };

      await expect(service.updateChildren(userId, dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('deve lançar BadRequestException para nome com apenas espaços', async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: userId });

      const dto: UpdateChildrenDto = {
        children: [
          {
            name: '   ',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
        ],
      };

      await expect(service.updateChildren(userId, dto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('Criar novos filhos', () => {
    it('deve criar novo filho quando child_id não fornecido', async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([]);
      prisma.child.create.mockResolvedValue({
        child_id: 'child-1',
        name: 'João Silva',
        birth_date: new Date('2020-01-01'),
        age_group: '5-7',
        parent_id: userId,
      });

      const dto: UpdateChildrenDto = {
        children: [
          {
            name: 'João Silva',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
        ],
      };

      const result = await service.updateChildren(userId, dto);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('João Silva');
      expect(result[0].birth_date).toBe('2020-01-01');
      expect(result[0].age_group).toBe('5-7');
      expect(prisma.child.create).toHaveBeenCalledWith({
        data: {
          name: 'João Silva',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
          parent_id: userId,
        },
      });
    });

    it('deve criar múltiplos filhos novos', async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([]);
      prisma.child.create
        .mockResolvedValueOnce({
          child_id: 'child-1',
          name: 'João',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
          parent_id: userId,
        })
        .mockResolvedValueOnce({
          child_id: 'child-2',
          name: 'Maria',
          birth_date: new Date('2019-01-01'),
          age_group: '7-9',
          parent_id: userId,
        });

      const dto: UpdateChildrenDto = {
        children: [
          {
            name: 'João',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
          {
            name: 'Maria',
            birth_date: '2019-01-01',
            age_group: '7-9',
          },
        ],
      };

      const result = await service.updateChildren(userId, dto);

      expect(result).toHaveLength(MULTIPLE_CHILDREN_COUNT);
      expect(result[0].name).toBe('João');
      expect(result[1].name).toBe('Maria');
      expect(prisma.child.create).toHaveBeenCalledTimes(
        MULTIPLE_CHILDREN_COUNT,
      );
    });
  });

  describe('Atualizar filhos existentes', () => {
    it('deve atualizar filho existente quando child_id fornecido', async () => {
      const childId = 'child-1';
      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([
        {
          child_id: childId,
          name: 'João Antigo',
          birth_date: new Date('2019-01-01'),
          age_group: '7-9',
          parent_id: userId,
        },
      ]);
      prisma.child.update.mockResolvedValue({
        child_id: childId,
        name: 'João Novo',
        birth_date: new Date('2020-01-01'),
        age_group: '5-7',
        parent_id: userId,
      });

      const dto: UpdateChildrenDto = {
        children: [
          {
            child_id: childId,
            name: 'João Novo',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
        ],
      };

      const result = await service.updateChildren(userId, dto);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('João Novo');
      expect(result[0].birth_date).toBe('2020-01-01');
      expect(prisma.child.update).toHaveBeenCalledWith({
        where: { child_id: childId },
        data: {
          name: 'João Novo',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
        },
      });
    });

    it('deve atualizar múltiplos filhos existentes', async () => {
      const childId1 = 'child-1';
      const childId2 = 'child-2';

      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([
        {
          child_id: childId1,
          name: 'João',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
          parent_id: userId,
        },
        {
          child_id: childId2,
          name: 'Maria',
          birth_date: new Date('2019-01-01'),
          age_group: '7-9',
          parent_id: userId,
        },
      ]);
      prisma.child.update
        .mockResolvedValueOnce({
          child_id: childId1,
          name: 'João Atualizado',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
          parent_id: userId,
        })
        .mockResolvedValueOnce({
          child_id: childId2,
          name: 'Maria Atualizada',
          birth_date: new Date('2019-01-01'),
          age_group: '7-9',
          parent_id: userId,
        });

      const dto: UpdateChildrenDto = {
        children: [
          {
            child_id: childId1,
            name: 'João Atualizado',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
          {
            child_id: childId2,
            name: 'Maria Atualizada',
            birth_date: '2019-01-01',
            age_group: '7-9',
          },
        ],
      };

      const result = await service.updateChildren(userId, dto);

      expect(result).toHaveLength(MULTIPLE_CHILDREN_COUNT);
      expect(result[0].name).toBe('João Atualizado');
      expect(result[1].name).toBe('Maria Atualizada');
      expect(prisma.child.update).toHaveBeenCalledTimes(
        MULTIPLE_CHILDREN_COUNT,
      );
    });
  });

  describe('Remover filhos', () => {
    it('deve remover filhos que não estão na lista fornecida', async () => {
      const childId1 = 'child-1';
      const childId2 = 'child-2';

      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([
        {
          child_id: childId1,
          name: 'João',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
          parent_id: userId,
        },
        {
          child_id: childId2,
          name: 'Maria',
          birth_date: new Date('2019-01-01'),
          age_group: '7-9',
          parent_id: userId,
        },
      ]);
      prisma.child.update.mockResolvedValue({
        child_id: childId1,
        name: 'João',
        birth_date: new Date('2020-01-01'),
        age_group: '5-7',
        parent_id: userId,
      });

      const dto: UpdateChildrenDto = {
        children: [
          {
            child_id: childId1,
            name: 'João',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
        ],
      };

      await service.updateChildren(userId, dto);

      expect(prisma.child.deleteMany).toHaveBeenCalledWith({
        where: { child_id: { in: [childId2] } },
      });
    });

    it('deve remover todos os filhos quando lista vazia é fornecida', async () => {
      const childId1 = 'child-1';
      const childId2 = 'child-2';

      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([
        {
          child_id: childId1,
          name: 'João',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
          parent_id: userId,
        },
        {
          child_id: childId2,
          name: 'Maria',
          birth_date: new Date('2019-01-01'),
          age_group: '7-9',
          parent_id: userId,
        },
      ]);

      const dto: UpdateChildrenDto = {
        children: [],
      };

      const result = await service.updateChildren(userId, dto);

      expect(result).toHaveLength(0);
      expect(prisma.child.deleteMany).toHaveBeenCalledWith({
        where: { child_id: { in: [childId1, childId2] } },
      });
    });

    it('não deve remover filhos quando todos permanecem na lista', async () => {
      const childId1 = 'child-1';
      const childId2 = 'child-2';

      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([
        {
          child_id: childId1,
          name: 'João',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
          parent_id: userId,
        },
        {
          child_id: childId2,
          name: 'Maria',
          birth_date: new Date('2019-01-01'),
          age_group: '7-9',
          parent_id: userId,
        },
      ]);
      prisma.child.update
        .mockResolvedValueOnce({
          child_id: childId1,
          name: 'João',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
          parent_id: userId,
        })
        .mockResolvedValueOnce({
          child_id: childId2,
          name: 'Maria',
          birth_date: new Date('2019-01-01'),
          age_group: '7-9',
          parent_id: userId,
        });

      const dto: UpdateChildrenDto = {
        children: [
          {
            child_id: childId1,
            name: 'João',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
          {
            child_id: childId2,
            name: 'Maria',
            birth_date: '2019-01-01',
            age_group: '7-9',
          },
        ],
      };

      await service.updateChildren(userId, dto);

      expect(prisma.child.deleteMany).not.toHaveBeenCalled();
    });
  });

  describe('Formato de retorno', () => {
    it('deve retornar formato correto com todos os campos', async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([]);
      prisma.child.create.mockResolvedValue({
        child_id: 'child-123',
        name: 'João Silva',
        birth_date: new Date('2020-05-15'),
        age_group: '5-7',
        parent_id: userId,
      });

      const dto: UpdateChildrenDto = {
        children: [
          {
            name: 'João Silva',
            birth_date: '2020-05-15',
            age_group: '5-7',
          },
        ],
      };

      const result = await service.updateChildren(userId, dto);

      expect(result[0]).toEqual({
        child_id: 'child-123',
        name: 'João Silva',
        birth_date: '2020-05-15',
        age_group: '5-7',
      });
    });

    it('deve converter datas para formato YYYY-MM-DD no retorno', async () => {
      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([]);
      prisma.child.create.mockResolvedValue({
        child_id: 'child-1',
        name: 'João',
        birth_date: new Date('2020-05-15T10:30:00Z'),
        age_group: '5-7',
        parent_id: userId,
      });

      const dto: UpdateChildrenDto = {
        children: [
          {
            name: 'João',
            birth_date: '2020-05-15',
            age_group: '5-7',
          },
        ],
      };

      const result = await service.updateChildren(userId, dto);

      expect(result[0].birth_date).toBe('2020-05-15');
    });
  });

  describe('Operações combinadas', () => {
    it('deve criar, atualizar e remover filhos na mesma chamada', async () => {
      const childId1 = 'child-1';
      const childId2 = 'child-2';
      const childId3 = 'child-3';

      prisma.user.findUnique.mockResolvedValue({ user_id: userId });
      prisma.child.findMany.mockResolvedValue([
        {
          child_id: childId1,
          name: 'João Antigo',
          birth_date: new Date('2020-01-01'),
          age_group: '5-7',
          parent_id: userId,
        },
        {
          child_id: childId2,
          name: 'Maria',
          birth_date: new Date('2019-01-01'),
          age_group: '7-9',
          parent_id: userId,
        },
        {
          child_id: childId3,
          name: 'Pedro',
          birth_date: new Date('2018-01-01'),
          age_group: '9-11',
          parent_id: userId,
        },
      ]);

      prisma.child.update.mockResolvedValue({
        child_id: childId1,
        name: 'João Novo',
        birth_date: new Date('2020-01-01'),
        age_group: '5-7',
        parent_id: userId,
      });

      prisma.child.create.mockResolvedValue({
        child_id: 'child-4',
        name: 'Ana',
        birth_date: new Date('2021-01-01'),
        age_group: '3-5',
        parent_id: userId,
      });

      const dto: UpdateChildrenDto = {
        children: [
          {
            child_id: childId1,
            name: 'João Novo',
            birth_date: '2020-01-01',
            age_group: '5-7',
          },
          {
            child_id: childId2,
            name: 'Maria',
            birth_date: '2019-01-01',
            age_group: '7-9',
          },
          {
            name: 'Ana',
            birth_date: '2021-01-01',
            age_group: '3-5',
          },
        ],
      };

      const result = await service.updateChildren(userId, dto);

      expect(result).toHaveLength(MULTIPLE_OPERATIONS_COUNT);
      expect(prisma.child.update).toHaveBeenCalled();
      expect(prisma.child.create).toHaveBeenCalled();
      expect(prisma.child.deleteMany).toHaveBeenCalledWith({
        where: { child_id: { in: [childId3] } },
      });
    });
  });
});
