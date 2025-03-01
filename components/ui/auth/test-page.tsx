"use client";

import { AuthDemo, AuthUsageExample } from "./index";

export function AuthTestPage() {
  return (
    <div className="container mx-auto py-8 space-y-12">
      <section>
        <h2 className="text-2xl font-bold mb-6">Authentication Components</h2>
        <AuthDemo />
      </section>
      
      <section>
        <h2 className="text-2xl font-bold mb-6">Authentication with Blur Overlay</h2>
        <AuthUsageExample />
      </section>
    </div>
  );
} 