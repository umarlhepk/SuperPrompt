"use client";

import { useSignIn } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useId, useState } from "react";

export function LoginDialog() {
  const id = useId();
  const { isLoaded, signIn, setActive } = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    try {
      setIsLoading(true);
      setError("");
      
      // Start the sign in process
      const signInAttempt = await signIn.create({
        identifier: email,
        password,
      });

      if (signInAttempt.status === "complete") {
        // Sign in successful, set the session
        await setActive({ session: signInAttempt.createdSessionId });
      } else if (signInAttempt.status === "needs_second_factor") {
        // 2FA is required
        // You would handle this differently
        setError("Two-factor authentication is required");
      } else if (signInAttempt.status === "needs_identifier") {
        setError("Email is required");
      } else if (signInAttempt.status === "needs_password") {
        setError("Password is required");
      } else {
        // This shouldn't happen
        setError("An unknown error occurred");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.errors?.[0]?.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google OAuth
  const handleGoogleSignIn = async () => {
    if (!isLoaded) return;
    
    try {
      // This will open a popup with Google OAuth
      await signIn.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: chrome.runtime.getURL("oauth-callback.html"),
        redirectUrlComplete: chrome.runtime.getURL("index.html"),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Magic Link
  const handleMagicLink = async () => {
    if (!isLoaded || !email) return;
    
    try {
      setIsLoading(true);
      setError("");
      
      // Create a sign-in with the email address
      await signIn.create({
        identifier: email,
        strategy: "email_link",
        redirectUrl: chrome.runtime.getURL("oauth-callback.html"),
      });
      
      // Show a success message or UI change
      // You might want to show a "Check your email" message
    } catch (err: any) {
      console.error(err);
      setError(err.errors?.[0]?.message || "Failed to send magic link");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle verification code submission (for 2FA if needed)
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    try {
      setIsLoading(true);
      setError("");
      
      // Attempt to verify the code
      const result = await signIn.attemptSecondFactor({
        strategy: "phone_code",
        code,
      });
      
      if (result.status === "complete") {
        // Sign in successful after 2FA
        await setActive({ session: result.createdSessionId });
      } else {
        setError("Verification failed. Please try again.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.errors?.[0]?.message || "Invalid verification code");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Sign in</Button>
      </DialogTrigger>
      <DialogContent>
        <div className="flex flex-col items-center gap-2">
          <div
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border"
            aria-hidden="true"
          >
            <svg
              className="stroke-zinc-800 dark:stroke-zinc-100"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 32 32"
              aria-hidden="true"
            >
              <circle cx="16" cy="16" r="12" fill="none" strokeWidth="8" />
            </svg>
          </div>
          <DialogHeader>
            <DialogTitle className="sm:text-center">Welcome to SuperPrompt</DialogTitle>
            <DialogDescription className="sm:text-center">
              Sign in to access your account and features.
            </DialogDescription>
          </DialogHeader>
        </div>

        {error && (
          <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
            {error}
          </div>
        )}

        {!pendingVerification ? (
          <>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={handleGoogleSignIn}
              disabled={!isLoaded || isLoading}
            >
              Login with Google
            </Button>

            <div className="flex items-center gap-3 before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              <span className="text-xs text-muted-foreground">Or</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${id}-magic-email`}>Magic Link</Label>
              <DialogDescription className="text-xs mb-2">
                Enter your email to receive a Magic Link for secure login. If you don't have an account, this will automatically create one for you.
              </DialogDescription>
              <Input 
                id={`${id}-magic-email`} 
                placeholder="hi@yourcompany.com" 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
              <Button 
                type="button" 
                className="w-full mt-2"
                onClick={handleMagicLink}
                disabled={!isLoaded || isLoading || !email}
              >
                {isLoading ? "Sending..." : "Send Magic Link"}
              </Button>
            </div>

            <div className="flex items-center gap-3 before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              <span className="text-xs text-muted-foreground">Or</span>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`${id}-email`}>Email</Label>
                  <Input 
                    id={`${id}-email`} 
                    placeholder="hi@yourcompany.com" 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`${id}-password`}>Password</Label>
                  <Input
                    id={`${id}-password`}
                    placeholder="Enter your password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="flex justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Checkbox 
                    id={`${id}-remember`} 
                    checked={rememberMe}
                    onCheckedChange={(checked) => 
                      setRememberMe(checked === true)
                    }
                  />
                  <Label htmlFor={`${id}-remember`} className="font-normal text-muted-foreground">
                    Remember me
                  </Label>
                </div>
                <a className="text-sm underline hover:no-underline" href="#">
                  Forgot password?
                </a>
              </div>
              <Button 
                type="submit" 
                className="w-full"
                disabled={!isLoaded || isLoading}
              >
                {isLoading ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </>
        ) : (
          <form className="space-y-5" onSubmit={handleVerify}>
            <div className="space-y-2">
              <Label htmlFor={`${id}-verification-code`}>Verification Code</Label>
              <DialogDescription className="text-xs mb-2">
                We've sent a verification code to your phone. Please enter it below.
              </DialogDescription>
              <Input
                id={`${id}-verification-code`}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "Verifying..." : "Verify Code"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
} 