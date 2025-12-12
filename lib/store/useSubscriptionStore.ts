import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { createChromeStorage } from "./chromeStorage";

// Plan types: Free, Starter, Plus, Pro
export type PlanName = "Free" | "Starter" | "Plus" | "Pro";

export interface Plan {
  name: PlanName;
  price: number;
  promptLimit: number;
  templateLimit: number;
  integrationLimit: number; // 1 for free, -1 unlimited for paid
  features: string[];
}

// Premium features shown to Plus/Pro users (only these 2)
export const PLUS_FEATURES = [
  "Advanced AI Models",
  "Unlimited Integrations",
];

export const PLANS: Record<PlanName, Plan> = {
  Free: {
    name: "Free",
    price: 0,
    promptLimit: 50,
    templateLimit: 0,
    integrationLimit: 1,
    features: ["Basic AI access", "1 integration"],
  },
  Starter: {
    name: "Starter",
    price: 9.99,
    promptLimit: 200,
    templateLimit: 2,
    integrationLimit: -1,
    features: ["Basic dashboard", "Usage analytics", "Unlimited integrations"],
  },
  Plus: {
    name: "Plus",
    price: 24.99,
    promptLimit: 600,
    templateLimit: 4,
    integrationLimit: -1,
    features: PLUS_FEATURES,
  },
  Pro: {
    name: "Pro",
    price: 39.99,
    promptLimit: 1200,
    templateLimit: 8,
    integrationLimit: -1,
    features: [
      ...PLUS_FEATURES,
      "Custom integrations",
      "White-label options",
    ],
  },
};

interface SubscriptionState {
  plan: PlanName;
  promptsUsed: number;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  lastSyncedAt?: number;
  setPlan: (plan: PlanName) => void;
  setStripeInfo: (customerId?: string, subscriptionId?: string) => void;
  incrementPrompts: (count?: number) => void;
  resetMonthlyUsage: () => void;
  // Helper getters
  isPaidPlan: () => boolean;
  isFreePlan: () => boolean;
  getIntegrationLimit: () => number;
  // Force refresh
  markStale: () => void;
  isStale: () => boolean;
  // Clear all persisted data
  clearPersistedData: () => void;
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      plan: "Free",
      promptsUsed: 0,
      stripeCustomerId: undefined,
      stripeSubscriptionId: undefined,
      lastSyncedAt: undefined,
      isLoading: true,
      setPlan: (plan) => {
        console.log("🔄 STORE: Setting plan to:", plan, "(was:", get().plan, ")");
        set({ plan, lastSyncedAt: Date.now() });
        console.log("✅ STORE: Plan is now:", get().plan);
      },
      setStripeInfo: (customerId, subscriptionId) =>
        set({ stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId }),
      incrementPrompts: (count = 1) =>
        set({ promptsUsed: get().promptsUsed + count }),
      resetMonthlyUsage: () => set({ promptsUsed: 0 }),
      isPaidPlan: () => {
        const plan = get().plan;
        return plan === "Starter" || plan === "Plus" || plan === "Pro";
      },
      isFreePlan: () => get().plan === "Free",
      getIntegrationLimit: () => PLANS[get().plan].integrationLimit,
      markStale: () => set({ lastSyncedAt: undefined }),
      isStale: () => {
        const lastSynced = get().lastSyncedAt;
        if (!lastSynced) return true;
        // Consider stale after 5 minutes
        return Date.now() - lastSynced > 5 * 60 * 1000;
      },
      clearPersistedData: () => {
        console.log("🧹 STORE: Clearing all persisted subscription data");
        // Clear from Chrome storage (async, but we don't need to wait)
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
          chrome.storage.local.remove('subscription-store').catch(() => {
            // Ignore errors during cleanup
          });
        }
        // Also try localStorage as fallback for development
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem('subscription-store');
        }
        // Reset state
        set({
          plan: "Free",
          promptsUsed: 0,
          stripeCustomerId: undefined,
          stripeSubscriptionId: undefined,
          lastSyncedAt: undefined,
          isLoading: true,
        });
      },
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: "subscription-store",
      storage: createJSONStorage(() => createChromeStorage('local')),
      // Exclude isLoading from persistence
      partialize: (state) => ({
        plan: state.plan,
        promptsUsed: state.promptsUsed,
        stripeCustomerId: state.stripeCustomerId,
        stripeSubscriptionId: state.stripeSubscriptionId,
        lastSyncedAt: state.lastSyncedAt
      }),
      onRehydrateStorage: () => (state) => {
        console.log("💾 STORE: Rehydrated subscription store:", state?.plan);
        // Do NOT stop loading here. We wait for App.tsx to verify with backend.
      },
    },
  ),
); 
