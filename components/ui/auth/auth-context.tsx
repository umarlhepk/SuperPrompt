"use client";

import { useAuth, useUser } from "@clerk/clerk-react";
import { createContext, useContext, ReactNode, useState, useEffect } from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  userId: null,
  userEmail: null,
  userName: null,
  signOut: async () => {},
});

export function useAuthContext() {
  return useContext(AuthContext);
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { isLoaded: isAuthLoaded, userId, signOut } = useAuth();
  const { isLoaded: isUserLoaded, user } = useUser();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthLoaded && isUserLoaded) {
      setIsLoading(false);
    }
  }, [isAuthLoaded, isUserLoaded]);

  const value = {
    isAuthenticated: !!userId,
    isLoading,
    userId,
    userEmail: user?.primaryEmailAddress?.emailAddress || null,
    userName: user?.fullName || user?.firstName || null,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
} 