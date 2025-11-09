export interface ChildDto {
  child_id: string;
  name: string;
  birth_date: Date;
  age_group: string;
  parent_id: string;
}

export interface UserResponseDto {
  user_id: string;
  name: string;
  email: string;
  user_type: string;
  profile_picture?: string;
  children?: ChildDto[];
  specialist_profile?: any;
}