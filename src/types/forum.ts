
export interface Question {
  question_id: string;
  title?: string | null;
  text: string;
  creation_date: string;
  keywords: string[];
  is_anonymous: boolean;
  user_id?: string | null;
  user?: {
    user_id: string;
    name: string;
    profile_picture?: string | null;
  } | null;
  _count?: {
    replies: number;
  };
}

export interface ForumPostsResponse {
  data: Question[];
  nextCursor: string | null;
}

export interface Author {
  id: string;
  name: string;
  avatar: string | null;
}

export interface Reply {
  id: string;
  content: string;
  text?: string;
  created_at: string;
  is_anonymous: boolean;
  author: Author;
}

export interface ForumPost {
  id: string;
  title: string;
  body: string;
  tags: string[];
  created_at: string;
  is_anonymous: boolean;
  author: Author;
  replies: Reply[];
}

export interface ApiForumPost {
  id: string;
  title: string;
  body: string;
  tags: string[];
  created_at: string;
  is_anonymous: boolean;
  author: Author;
  replies: Reply[];
}

export interface ApiReply {
  id: string;
  content: string;
  text?: string;
  created_at: string;
  is_anonymous: boolean;
  author: Author;
}

export interface CreateReplyDto {
  text: string;
  is_anonymous: boolean;
}

export interface CreateReplyResponse {
  id: string;
  content: string;
  created_at: string;
  is_anonymous: boolean;
  author: {
    id: string;
    name: string;
    avatar: string | null;
  };
}

export const mapQuestionToForumPost = (question: Question): ForumPost => ({
  id: question.question_id,
  title: question.title || '',
  body: question.text,
  tags: question.keywords,
  created_at: question.creation_date,
  is_anonymous: question.is_anonymous,
  author: question.user ? {
    id: question.user.user_id,
    name: question.user.name,
    avatar: question.user.profile_picture || null
  } : {
    id: '',
    name: 'Anônimo',
    avatar: null
  },
  replies: []
});