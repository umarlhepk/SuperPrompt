"use client";

import { SignupDialog, LoginDialog, ConfirmationCodeDialog } from './index';

export function AuthDemo() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-bold mb-4">SuperPrompt Authentication</h1>
      <div className="flex gap-4">
        <SignupDialog />
        <LoginDialog />
        <ConfirmationCodeDialog />
      </div>
    </div>
  );
} 