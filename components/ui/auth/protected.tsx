"use client";

import { ReactNode } from "react";
import { useAuthContext } from "./auth-context";
import { BlurOverlay } from "./blur-overlay";

interface ProtectedProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function Protected({ children, fallback }: ProtectedProps) {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <BlurOverlay fallback={fallback}>{children}</BlurOverlay>;
  }

  return <>{children}</>;
} 