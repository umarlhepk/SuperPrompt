"use client";

import { useEffect, useState } from "react";
import { 
  SignupDialog, 
  LoginDialog, 
  ClerkProvider, 
  AuthProvider, 
  useAuthContext,
  Protected 
} from "@/components/ui/auth";
import { Button } from "@/components/ui/button";

// Component to determine which auth dialog to show
function AuthDialogs() {
  const { isAuthenticated, isLoading } = useAuthContext();
  const [isFirstTimeUser, setIsFirstTimeUser] = useState<boolean | null>(null);
  
  useEffect(() => {
    // Check if this is the first time the user is using the extension
    chrome.storage.local.get(['hasUsedExtensionBefore'], (result) => {
      setIsFirstTimeUser(!result.hasUsedExtensionBefore);
      
      // If this is not the first time, mark it for future reference
      if (!result.hasUsedExtensionBefore) {
        chrome.storage.local.set({ hasUsedExtensionBefore: true });
      }
    });
  }, []);
  
  if (isLoading || isFirstTimeUser === null) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (isAuthenticated) {
    return null; // Don't show auth dialogs if already authenticated
  }
  
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
      <div className="bg-background p-6 rounded-lg shadow-lg max-w-md w-full">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <img
              src="/icon.png"
              alt="SuperPrompt Logo"
              className="w-12 h-12"
            />
          </div>
          <h2 className="text-xl font-bold mb-2">Welcome to SuperPrompt</h2>
          <p className="text-muted-foreground">
            {isFirstTimeUser 
              ? "Create an account to get started with SuperPrompt" 
              : "Sign in to continue using SuperPrompt"}
          </p>
        </div>
        
        {isFirstTimeUser ? (
          <div className="space-y-4">
            <SignupDialog />
            <div className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Button 
                variant="link" 
                className="p-0 h-auto" 
                onClick={() => setIsFirstTimeUser(false)}
              >
                Sign in
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <LoginDialog />
            <div className="text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Button 
                variant="link" 
                className="p-0 h-auto" 
                onClick={() => setIsFirstTimeUser(true)}
              >
                Sign up
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Main popup content
function PopupContent() {
  const { isAuthenticated, userName, signOut } = useAuthContext();
  
  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">SuperPrompt</h1>
        
        {isAuthenticated && (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => signOut()}
          >
            Sign Out
          </Button>
        )}
      </div>
      
      <Protected>
        <div className="space-y-6">
          <div className="p-4 border rounded-lg">
            <h2 className="text-lg font-medium mb-2">Welcome, {userName || "User"}!</h2>
            <p className="text-muted-foreground">
              You now have access to all SuperPrompt features.
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="border rounded-lg p-3">
              <h3 className="font-medium">Feature 1</h3>
              <p className="text-sm text-muted-foreground">Description of feature 1</p>
            </div>
            <div className="border rounded-lg p-3">
              <h3 className="font-medium">Feature 2</h3>
              <p className="text-sm text-muted-foreground">Description of feature 2</p>
            </div>
            <div className="border rounded-lg p-3">
              <h3 className="font-medium">Feature 3</h3>
              <p className="text-sm text-muted-foreground">Description of feature 3</p>
            </div>
            <div className="border rounded-lg p-3">
              <h3 className="font-medium">Feature 4</h3>
              <p className="text-sm text-muted-foreground">Description of feature 4</p>
            </div>
          </div>
        </div>
      </Protected>
      
      <AuthDialogs />
    </div>
  );
}

// Main popup component with auth providers
export function PopupWithAuth() {
  return (
    <ClerkProvider>
      <AuthProvider>
        <PopupContent />
      </AuthProvider>
    </ClerkProvider>
  );
} 