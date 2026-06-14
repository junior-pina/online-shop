export type UserRole = 'ADMIN' | 'CLIENT';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  active: boolean;
}

export interface StoredUser extends AuthUser {
  passwordHash: string;
  passwordSalt: string;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}

export interface JwtPayload {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterUserInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}
