"use client";

import { useSignUp } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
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

export function SignupDialog() {
  const id = useId();
  const { isLoaded, signUp, setActive } = useSignUp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    try {
      setIsLoading(true);
      setError("");
      
      const fullName = `${firstName} ${lastName}`.trim();
      
      // Start the sign up process
      await signUp.create({
        emailAddress: email,
        password,
        firstName,
        lastName,
      });

      // Send the email verification code
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      
      // Change UI to show verification code input
      setPendingVerification(true);
    } catch (err: any) {
      console.error(err);
      setError(err.errors?.[0]?.message || "An error occurred during sign up");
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
      
      // Attempt to verify the email address
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });
      
      if (completeSignUp.status !== "complete") {
        // The status can also be `abandoned` or `missing_requirements`
        setError("Verification failed. Please try again.");
        return;
      }
      
      // Sign up is complete, set the user session
      await setActive({ session: completeSignUp.createdSessionId });
    } catch (err: any) {
      console.error(err);
      setError(err.errors?.[0]?.message || "An error occurred during verification");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google OAuth
  const handleGoogleSignUp = async () => {
    if (!isLoaded) return;
    
    try {
      // This will open a popup with Google OAuth
      await signUp.authenticateWithRedirect({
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
      await signUp.create({
        emailAddress: email,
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

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Sign up</Button>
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
            <DialogTitle className="sm:text-center">Sign up SuperPrompt</DialogTitle>
            <DialogDescription className="sm:text-center">
              Sign up and get 40 free credits - no credit card required.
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
              onClick={handleGoogleSignUp}
              disabled={!isLoaded || isLoading}
            >
              Continue with Google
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
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor={`${id}-first-name`}>First name</Label>
                    <Input 
                      id={`${id}-first-name`} 
                      placeholder="John" 
                      type="text"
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
                      type="text"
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
              <Button 
                type="submit" 
                className="w-full"
                disabled={!isLoaded || isLoading}
              >
                {isLoading ? "Signing up..." : "Sign up"}
              </Button>
            </form>
          </>
        ) : (
          <form className="space-y-5" onSubmit={handleVerify}>
            <div className="space-y-2">
              <Label htmlFor={`${id}-verification-code`}>Verification Code</Label>
              <DialogDescription className="text-xs mb-2">
                We've sent a verification code to your email. Please enter it below.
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
              {isLoading ? "Verifying..." : "Verify Email"}
            </Button>
          </form>
        )}

        <p className="text-center text-xs text-muted-foreground">
          By signing up you agree to our{" "}
          <a className="underline hover:no-underline" href="#">
            Terms
          </a>
          .
        </p>
      </DialogContent>
    </Dialog>
  );
} 