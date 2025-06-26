import { create } from "zustand";
import { persist } from "zustand/middleware";

export type PlanName = "Trial" | "Starter" | "Plus" | "Pro" | "Free";

export interface Plan {
  name: PlanName;
  price: number; // monthly price USD or 0 for free/trial
  promptLimit: number; // per month or total for trial
  templateLimit: number;
  features: string[];
  durationDays?: number; // for trial
}

export const PLANS: Record<PlanName, Plan> = {
  Trial: {
    name: "Trial",
    price: 0,
    promptLimit: 50,
    templateLimit: 0,
    features: ["Basic access"],
    durationDays: 7,
  },
  Starter: {
    name: "Starter",
    price: 9.99,
    promptLimit: 200,
    templateLimit: 2,
    features: ["Basic dashboard", "Usage analytics"],
  },
  Plus: {
    name: "Plus",
    price: 24.99,
    promptLimit: 600,
    templateLimit: 4,
    features: ["Advanced dashboard", "Export", "API access"],
  },
  Pro: {
    name: "Pro",
    price: 39.99,
    promptLimit: 1200,
    templateLimit: 8,
    features: [
      "All Plus features",
      "Custom integrations",
      "White-label options",
    ],
  },
  Free: {
    name: "Free",
    price: 0,
    promptLimit: 20,
    templateLimit: 0,
    features: ["Limited access"],
  },
};

interface SubscriptionState {
  plan: PlanName;
  trialExpiresAt?: string; // ISO date string
  promptsUsed: number;
  setPlan: (plan: PlanName, trialExpiresAt?: string) => void;
  incrementPrompts: (count?: number) => void;
  resetMonthlyUsage: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      plan: "Trial",
      trialExpiresAt: undefined,
      promptsUsed: 0,
      setPlan: (plan, date) => set({ plan, trialExpiresAt: date }),
      incrementPrompts: (count = 1) =>
        set({ promptsUsed: get().promptsUsed + count }),
      resetMonthlyUsage: () => set({ promptsUsed: 0 }),
    }),
    {
      name: "subscription-store",
    },
  ),
); 