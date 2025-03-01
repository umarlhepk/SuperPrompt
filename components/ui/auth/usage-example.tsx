"use client";

import { useState } from "react";
import { BlurOverlay, Protected } from "./index";
import { Button } from "../button";
import { createContext } from "react";

// Create a mock context with the same shape as the real AuthContext
interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  signOut: () => Promise<void>;
}

const MockAuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  userId: null,
  userEmail: null,
  userName: null,
  signOut: async () => {},
});

// This is a demo component that shows how to use the auth components
// It simulates authentication with a local state
export function AuthUsageExample() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Mock auth context for demo purposes
  const mockAuthValue: AuthContextType = {
    isAuthenticated,
    isLoading,
    userId: isAuthenticated ? "mock-user-id" : null,
    userEmail: isAuthenticated ? "user@example.com" : null,
    userName: isAuthenticated ? "Demo User" : null,
    signOut: async () => {
      setIsLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  };
  
  return (
    <MockAuthContext.Provider value={mockAuthValue}>
      <div className="p-4 space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">SuperPrompt Extension</h1>
          
          {isAuthenticated ? (
            <Button 
              variant="outline" 
              onClick={() => setIsAuthenticated(false)}
            >
              Sign Out
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsLoading(true);
                  // Simulate API call
                  setTimeout(() => {
                    setIsAuthenticated(true);
                    setIsLoading(false);
                  }, 500);
                }}
              >
                Demo: Authenticate
              </Button>
            </div>
          )}
        </div>
        
        <Protected>
          <div className="p-4 border rounded-lg">
            <h2 className="text-lg font-medium mb-2">Protected Content</h2>
            <p className="text-muted-foreground">
              This content is only visible to authenticated users. When not authenticated,
              this content will be blurred and an authentication overlay will be shown.
            </p>
            
            <div className="mt-4 grid grid-cols-2 gap-4">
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
      </div>
    </MockAuthContext.Provider>
  );
} 