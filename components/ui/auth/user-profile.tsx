"use client";

import { useUser, useAuth } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "./auth-context";

export function UserProfile() {
  const { user } = useUser();
  const { signOut } = useAuth();
  const { userName, userEmail } = useAuthContext();

  const handleSignOut = async () => {
    try {
      // Clear token from storage
      await new Promise<void>((resolve) => {
        chrome.runtime.sendMessage({ type: 'CLEAR_AUTH_TOKEN' }, () => {
          resolve();
        });
      });
      
      // Sign out from Clerk
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="p-4 border rounded-lg">
      <div className="flex items-center gap-4 mb-4">
        {user.imageUrl ? (
          <img 
            src={user.imageUrl} 
            alt={userName || "User"} 
            className="w-12 h-12 rounded-full"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
            {userName?.charAt(0) || "U"}
          </div>
        )}
        <div>
          <h3 className="font-medium">{userName || "User"}</h3>
          <p className="text-sm text-muted-foreground">{userEmail || ""}</p>
        </div>
      </div>
      
      <Button 
        variant="outline" 
        className="w-full" 
        onClick={handleSignOut}
      >
        Sign out
      </Button>
    </div>
  );
} 