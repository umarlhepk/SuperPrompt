"use client";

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

export function ConfirmationCodeDialog() {
  const id = useId();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  
  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow single character
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    
    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`${id}-code-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };
  
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Enter Code</Button>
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
            <DialogTitle className="sm:text-center">Verification Code</DialogTitle>
            <DialogDescription className="sm:text-center">
              Enter the 6-digit code sent to your email
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-5">
          <div className="flex justify-center gap-2">
            {code.map((digit, index) => (
              <Input
                key={index}
                id={`${id}-code-${index}`}
                className="w-10 h-12 text-center text-lg"
                value={digit}
                onChange={(e) => handleCodeChange(index, e.target.value)}
                maxLength={1}
                inputMode="numeric"
                pattern="[0-9]*"
              />
            ))}
          </div>
          
          <Button type="button" className="w-full">
            Verify Code
          </Button>
          
          <div className="text-center">
            <span className="text-sm text-muted-foreground">
              Didn't receive a code?{" "}
              <button className="text-primary underline hover:no-underline">
                Resend
              </button>
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 