import { UserType } from './enum/user-type-enum';

export const mockParentUser = {
  user_id: 'u1',
  name: 'Test Parent',
  email: 'parent@example.com',
  user_type: UserType.PARENT,
  profile_picture: '',
  children: [],
  profile: null,
  password: 'hashedpassword123',
  deletedAt: null,
};

export const mockAdminUser = {
  user_id: 'admin1',
  name: 'Admin User',
  email: 'admin@example.com',
  user_type: UserType.ADMIN,
  profile: null,
  children: [],
  profile_picture: '',
  password: 'hashedpassword456',
  deletedAt: null,
};

export const mockSpecialistUser = {
  user_id: 's1',
  name: 'Test Specialist',
  email: 'specialist@example.com',
  user_type: UserType.SPECIALIST,
  profile_picture: 'http://image.url/pic.jpg',
  children: [],
  profile: {
    specialist_id: 'p1',
    specialty: 'Psicologia Infantil',
    description: 'Especialista experiente.',
    council_number: 'CRP 12345',
  },
  password: 'hashedpassword789',
  deletedAt: null,
};
