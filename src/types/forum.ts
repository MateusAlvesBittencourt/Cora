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
