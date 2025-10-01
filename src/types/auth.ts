// Tipos para Auth (baseados nos DTOs do backend NestJS)

export interface LoginDto {
  email: string;
  password: string;
}

export interface AccessTokenDto {
  accessToken: string;
  userType: string;
}

export interface AuthenticatedUserDto {
  userId: string;
  userName: string;
  userType: string;
}

export interface AuthenticatedRequest {
  payload: {
    userId: string;
  };
}