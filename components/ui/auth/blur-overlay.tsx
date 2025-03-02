"use client";

import { ReactNode } from "react";
import { LoginDialog, SignupDialog } from "./index";
import { useAuthContext } from "./auth-context";

interface BlurOverlayProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function BlurOverlay({ children, fallback }: BlurOverlayProps) {
  const { isAuthenticated, isLoading } = useAuthContext();

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If authenticated, show the content
  if (isAuthenticated) {
    return <>{children}</>;
  }

  // If not authenticated, show the auth overlay with white background
  return (
    <div className="relative w-full h-full">
      {/* Hidden content - not visible but maintains structure */}
      <div className="absolute inset-0 opacity-0 pointer-events-none">
        {children}
      </div>
      
      {/* Auth overlay - positioned above the content */}
      <div className="absolute inset-0 flex items-center justify-center bg-white z-50">
        {fallback || (
          <div className="text-center p-4">
            <div className="flex justify-center mb-4">
              <img
                src="/icon.png"
                alt="SuperPrompt Logo"
                className="w-12 h-12"
              />
            </div>
            <h2 className="text-xl font-bold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground mb-4">Please sign in or create an account to continue</p>
            <div className="flex gap-3 justify-center">
              <LoginDialog />
              <SignupDialog />
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 