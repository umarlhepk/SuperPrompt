import { defineUnlistedScript } from 'wxt/sandbox';
import React from "react";
import { createRoot } from "react-dom/client";
import { ClerkProvider } from "@/components/ui/auth/clerk-provider";
import "../globals.css";

const OAuthCallback = () => {
  return (
    <ClerkProvider>
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <h1 className="text-xl font-bold mb-2">Completing Authentication</h1>
        <p className="text-muted-foreground">Please wait while we complete your authentication...</p>
      </div>
    </ClerkProvider>
  );
};

export default defineUnlistedScript(() => {
  // Wait for DOM to be ready
  document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById("root");
    if (container) {
      const root = createRoot(container);
      root.render(
        <React.StrictMode>
          <OAuthCallback />
        </React.StrictMode>
      );
    } else {
      console.error("Root element not found");
    }
  });
}); 