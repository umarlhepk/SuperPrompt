// Core authentication types
export interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
  verified_email: boolean;
}

export interface DatabaseUser {
  id: string;
  customer_id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  google_id: string;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: DatabaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthSession {
  user: DatabaseUser;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

export type AuthEventType = 'SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED' | 'ERROR';

export interface AuthEvent {
  type: AuthEventType;
  session?: AuthSession;
  error?: string;
} 