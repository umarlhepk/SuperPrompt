"use client";

// Re-export everything from the main auth context
export { 
  AuthProvider, 
  useAuth, 
  AuthContextType 
} from '../../../lib/auth/auth-context';

// For backward compatibility, provide useAuthContext as an alias to useAuth
import { useAuth } from '../../../lib/auth/auth-context';
export const useAuthContext = useAuth; 