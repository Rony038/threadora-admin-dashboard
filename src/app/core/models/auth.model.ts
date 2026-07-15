export interface AuthResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CurrentUser {
  userId: number;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
}
