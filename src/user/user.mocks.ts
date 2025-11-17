export const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    findMany: jest.fn(),
    runSeed: jest.fn(),
    getUserById: jest.fn(),
  },
  child: {
    findMany: jest.fn(),
    deleteMany: jest.fn(),
    update: jest.fn(),
    create: jest.fn(),
  },
  specialistProfile: {
    create: jest.fn(),
  },
  $transaction: jest.fn(),
};

export const mockHashService = {
  hash: jest.fn(),
};

export const mockUser = {
  user_id: 'u1',
  name: 'Test User',
  email: 'test@example.com',
  user_type: 'parent',
  profile_picture: '',
  password: 'hashed_password',
};

export const mockChild = {
  child_id: 'c1',
  name: 'Test Child',
  birth_date: new Date('2020-01-01'),
  age_group: '5-7',
  parent_id: 'u1',
};

export const mockUpdateChildrenDto = {
  children: [
    {
      child_id: 'c1',
      name: 'Updated Child',
      birth_date: '2020-01-01',
      age_group: '5-7',
    },
  ],
};
