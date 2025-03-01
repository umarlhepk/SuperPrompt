import { Protected, UserProfile } from "@/components/ui/auth";

export function ExampleProtectedContent() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Protected Content Example</h2>
      
      {/* User profile is only shown when authenticated */}
      <UserProfile />
      
      {/* Protected content with blur overlay */}
      <Protected>
        <div className="p-6 border rounded-lg">
          <h3 className="text-xl font-medium mb-4">Premium Content</h3>
          <p>This content is only visible to authenticated users.</p>
          <p className="mt-2">You can access all features now!</p>
        </div>
      </Protected>
    </div>
  );
} 