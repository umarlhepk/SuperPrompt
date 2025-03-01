import { ClerkProvider as BaseClerkProvider } from "@clerk/clerk-react";
import { ReactNode, useEffect, useState } from "react";

// You'll need to get these from your Clerk dashboard
const CLERK_PUBLISHABLE_KEY = process.env.VITE_CLERK_PUBLISHABLE_KEY || "pk_test_dG91Y2hlZC1zdGFsbGlvbi00Ny5jbGVyay5hY2NvdW50cy5kZXYk";

// Define a simple dark theme object instead of importing from @clerk/themes
const darkTheme = {
  colors: {
    background: 'hsl(222.2 84% 4.9%)',
    foreground: 'hsl(210 40% 98%)',
    primary: 'hsl(217.2 91.2% 59.8%)',
    primaryLight: 'hsl(217.2 91.2% 69.8%)',
    primaryDark: 'hsl(217.2 91.2% 49.8%)',
    success: 'hsl(145.7 64.2% 55.1%)',
    successLight: 'hsl(145.7 64.2% 65.1%)',
    successDark: 'hsl(145.7 64.2% 45.1%)',
    warning: 'hsl(43 96.0% 58.0%)',
    warningLight: 'hsl(43 96.0% 68.0%)',
    warningDark: 'hsl(43 96.0% 48.0%)',
    destructive: 'hsl(0 62.8% 30.6%)',
    destructiveLight: 'hsl(0 62.8% 40.6%)',
    destructiveDark: 'hsl(0 62.8% 20.6%)',
  }
};

interface ClerkProviderProps {
  children: ReactNode;
  appearance?: "light" | "dark" | "system";
}

export function ClerkProvider({ children, appearance = "system" }: ClerkProviderProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  
  // Detect system theme and changes
  useEffect(() => {
    if (appearance === "system") {
      // Check system preference
      const isDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setTheme(isDarkMode ? "dark" : "light");
      
      // Listen for changes
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = (e: MediaQueryListEvent) => {
        setTheme(e.matches ? "dark" : "light");
      };
      
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    } else {
      setTheme(appearance);
    }
  }, [appearance]);

  return (
    <BaseClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      appearance={{
        baseTheme: theme === "dark" ? darkTheme : undefined,
        variables: {
          colorPrimary: "hsl(var(--primary))",
          colorText: "hsl(var(--foreground))",
          colorTextSecondary: "hsl(var(--muted-foreground))",
          colorBackground: "hsl(var(--background))",
          colorInputBackground: "hsl(var(--background))",
          colorInputText: "hsl(var(--foreground))",
          fontFamily: "inherit",
          borderRadius: "0.5rem",
        },
      }}
    >
      {children}
    </BaseClerkProvider>
  );
} 