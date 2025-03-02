"use client";

import { useAuth } from "./clerk-provider";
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
import { Cross2Icon } from "@radix-ui/react-icons";
import * as DialogPrimitive from "@radix-ui/react-dialog";

export function SignupDialog() {
  const id = useId();
  const { isLoaded, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    try {
      setIsLoading(true);
      setError("");
      
      // Validate password
      if (password.length < 6) {
        setError("Password must be at least 6 characters");
        setIsLoading(false);
        return;
      }
      
      // Start the sign up process
      const result = await signUp(email, password, firstName, lastName);

      if (result.status === "complete") {
        // Sign up successful
        setIsSuccess(true);
        // Close dialog after a short delay
        setTimeout(() => {
          const closeButton = document.querySelector('[aria-label="Close"]') as HTMLButtonElement;
          if (closeButton) closeButton.click();
        }, 1500);
      } else {
        // For demo purposes, we'll simulate email verification
        setPendingVerification(true);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during sign up");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle verification code submission
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    try {
      setIsLoading(true);
      setError("");
      
      // For demo purposes, we'll simulate verification
      // In a real implementation, you would verify the code with your backend
      
      if (code === "123456") {
        // Verification successful
        setIsSuccess(true);
        // Close dialog after a short delay
        setTimeout(() => {
          const closeButton = document.querySelector('[aria-label="Close"]') as HTMLButtonElement;
          if (closeButton) closeButton.click();
        }, 1500);
      } else {
        setError("Invalid verification code. Try 123456 for demo.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during verification");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google OAuth
  const handleGoogleSignUp = async () => {
    try {
      setIsLoading(true);
      setError("");
      
      // For demo purposes, we'll simulate a successful Google sign-up
      // In a real implementation, you would integrate with Google OAuth
      
      // Generate fake user data
      const email = "user" + Math.floor(Math.random() * 1000) + "@gmail.com";
      const result = await signUp(email, "google_oauth_token", "Google", "User");
      
      if (result.status === "complete") {
        setIsSuccess(true);
        // Close dialog after a short delay
        setTimeout(() => {
          const closeButton = document.querySelector('[aria-label="Close"]') as HTMLButtonElement;
          if (closeButton) closeButton.click();
        }, 1500);
      } else {
        setError(result.error || "Google sign up failed");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Google sign up failed");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Magic Link
  const handleMagicLink = async () => {
    if (!isLoaded || !email) return;
    
    try {
      setIsLoading(true);
      setError("");
      
      // For demo purposes, we'll simulate sending a magic link
      // In a real implementation, you would send an email with a magic link
      
      // Show a success message
      setError("");
      alert(`Magic link sent to ${email}! (This is a demo, no actual email is sent)`);
      
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to send magic link");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Sign up</Button>
      </DialogTrigger>
      <DialogContent className="w-[350px] p-6">
        <div className="flex justify-end">
          <DialogPrimitive.Close className="group absolute right-3 top-3 flex size-7 items-center justify-center rounded-lg outline-offset-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring/70 disabled:pointer-events-none">
            <Cross2Icon
              width={16}
              height={16}
              strokeWidth={2}
              className="opacity-60 transition-opacity group-hover:opacity-100"
            />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        </div>
        
        <div className="flex flex-col items-center gap-2 mb-4">
          <div
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border"
            aria-hidden="true"
          >
            <img
              src="/icon.png"
              alt="SuperPrompt Logo"
              className="w-8 h-8"
            />
          </div>
          <DialogHeader>
            <DialogTitle className="text-center text-xl">Create an account</DialogTitle>
            <DialogDescription className="text-center text-sm">
              Sign up to get started with SuperPrompt
            </DialogDescription>
          </DialogHeader>
        </div>

        {error && (
          <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md mb-4">
            {error}
          </div>
        )}

        {isSuccess && (
          <div className="bg-green-500/15 text-green-500 text-sm p-3 rounded-md mb-4">
            Successfully signed up!
          </div>
        )}

        <div className="space-y-4">
          <div>
            <h3 className="text-base font-medium mb-2">Connect</h3>
            <Button 
              variant="outline" 
              className="w-full flex items-center justify-center gap-2"
              onClick={handleGoogleSignUp}
              disabled={!isLoaded || isLoading}
            >
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </Button>
          </div>

          <div className="flex items-center gap-3 before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
            <span className="text-xs text-muted-foreground">Or</span>
          </div>

          <div>
            <h3 className="text-base font-medium mb-2">Magic Link</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Enter your email to receive a Magic Link for secure signup.
            </p>
            <div className="space-y-2">
              <Input 
                id={`${id}-magic-email`} 
                placeholder="example@mail.com" 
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
                {isLoading ? "Sending..." : "Send"}
              </Button>
            </div>
          </div>
        </div>

        {pendingVerification && (
          <form className="space-y-5 mt-4" onSubmit={handleVerify}>
            <div className="space-y-2">
              <Label htmlFor={`${id}-verification-code`}>Verification Code</Label>
              <DialogDescription className="text-xs mb-2">
                We've sent a verification code to your email. Please enter it below.
                (For demo, use code: 123456)
              </DialogDescription>
              <Input
                id={`${id}-verification-code`}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Verifying..." : "Verify"}
            </Button>
          </form>
        )}

        {!pendingVerification && (
          <form className="space-y-5 mt-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`${id}-first-name`}>First name</Label>
                <Input
                  id={`${id}-first-name`}
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-last-name`}>Last name</Label>
                <Input
                  id={`${id}-last-name`}
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${id}-email`}>Email</Label>
              <Input
                id={`${id}-email`}
                placeholder="example@mail.com"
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
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                Password must be at least 6 characters long
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id={`${id}-terms`} required />
              <label
                htmlFor={`${id}-terms`}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I agree to the{" "}
                <a href="#" className="text-primary hover:underline">
                  terms of service
                </a>{" "}
                and{" "}
                <a href="#" className="text-primary hover:underline">
                  privacy policy
                </a>
              </label>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Creating account..." : "Create account"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
} 