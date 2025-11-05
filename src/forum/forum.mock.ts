import { CreateQuestionDto } from './dtos/create-forum.dto';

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
