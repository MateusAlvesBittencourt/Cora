import { CreateQuestionDto } from './dtos/question.dto';

export const mockCreateQuestionDto: CreateQuestionDto = {
  title: 'Forum Title',
  text: 'This is a test forum post.',
  is_anonymous: false,
  keywords: ['test', 'forum'],
};

export const mockQuestionResponseDto = {
  question_id: 'test-forum-id',
  title: 'Forum Title',
  text: 'This is a test forum post.',
  creation_date: new Date(),
  is_anonymous: false,
  keywords: ['test', 'forum'],
  user_id: 'test-user-id',
};

export const mockPostWithReplies = {
  question_id: 'q1',
  title: 'Post Teste',
  text: 'Conteúdo do post',
  creation_date: new Date(),
  keywords: ['nestjs', 'forum'],
  is_anonymous: false,
  user: {
    user_id: 'u1',
    name: 'User One',
    profile_picture: 'pic.png',
  },
  replies: [
    {
      reply_id: 'r1',
      text: 'Primeira resposta',
      creation_date: new Date(),
      is_anonymous: false,
      user: {
        user_id: 'u2',
        name: 'User Two',
        profile_picture: 'avatar2.png',
      },
    },
    {
      reply_id: 'r2',
      text: 'Resposta anônima',
      creation_date: new Date(),
      is_anonymous: true,
      user: {
        user_id: 'u3',
        name: 'User Three',
        profile_picture: 'avatar3.png',
      },
    },
  ],
};

export const mockAnonymousPost = {
  question_id: 'q2',
  title: 'Post Anônimo',
  text: 'Texto do post',
  creation_date: new Date(),
  keywords: ['test'],
  is_anonymous: true,
  user: {
    user_id: 'u9',
    name: 'User Nine',
    profile_picture: 'pic9.png',
  },
  replies: [],
};
