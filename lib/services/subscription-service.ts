import { supabase } from "../supabase";
import { useSubscriptionStore, PlanName, PLANS } from "../store/useSubscriptionStore";

/**
 * Normalize plan name from Supabase to our PlanName type.
 */
function normalizePlanName(planFromDb: string | null | undefined): PlanName {
  if (!planFromDb) return "Free";
  
  const normalized = planFromDb.toLowerCase();
  
  if (normalized === "trial") return "Free";
  if (normalized === "free") return "Free";
  if (normalized === "starter") return "Starter";
  if (normalized === "plus") return "Plus";
  if (normalized === "pro") return "Pro";
  
  return "Free";
}

/**
 * Get the correct auth.users.id from Supabase directly.
 * This is the ONLY reliable way to get the correct user ID for subscription lookups.
 */
async function getAuthUserId(): Promise<string | null> {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
      console.error("❌ Failed to get auth user:", error.message);
      return null;
    }
    if (user?.id) {
      console.log("✅ Got auth.users.id from Supabase:", user.id.slice(0, 8));
      return user.id;
    }
    return null;
  } catch (err) {
    console.error("❌ Exception getting auth user:", err);
    return null;
  }
}

export class SubscriptionService {
  /**
   * Sync subscription data from Supabase for a user.
   * ALWAYS fetches fresh data from server - this is the source of truth.
   * 
   * IMPORTANT: This method now gets the correct user ID directly from Supabase auth,
   * ignoring the passed userId parameter for the database lookup.
   * The passed userId is only used as a last resort fallback.
   */
  static async syncForUser(passedUserId?: string): Promise<PlanName> {
    try {
      // STEP 1: Get the CORRECT user ID from Supabase auth directly
      // This is the auth.users.id which matches subscriptions table
      const authUserId = await getAuthUserId();
      
      if (!authUserId) {
        console.warn("⚠️ No auth user found, user might not be logged in");
        // Try the passed ID as fallback
        if (!passedUserId) {
          console.error("❌ No user ID available at all");
          useSubscriptionStore.getState().setPlan("Free");
          return "Free";
        }
        console.log("⚠️ Using passed userId as fallback:", passedUserId.slice(0, 8));
      }

      const userId = authUserId || passedUserId!;
      console.log("🔄 Syncing subscription for user:", userId.slice(0, 8), authUserId ? "(from Supabase auth)" : "(from fallback)");
      
      // STEP 2: Fetch subscription from database
      const { data: sub, error } = await supabase
        .from("subscriptions")
        .select("plan_name, stripe_customer_id, stripe_subscription_id, status")
        .eq("user_id", userId)
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          // No subscription found - this is expected for new users
          console.log("📝 No subscription found for user, defaulting to Free");
          useSubscriptionStore.getState().setPlan("Free");
          return "Free";
        }
        console.error("❌ Subscription fetch error:", error.message, error.code);
        useSubscriptionStore.getState().setPlan("Free");
        return "Free";
      }

      // STEP 3: Normalize and store the plan
      const plan = normalizePlanName(sub?.plan_name);
      
      console.log("✅ Subscription synced successfully:", { 
        plan,
        rawPlan: sub?.plan_name,
        stripeSubId: sub?.stripe_subscription_id?.slice(0, 15),
        status: sub?.status 
      });

      // Update store with fresh data
      useSubscriptionStore.getState().setPlan(plan);
      
      if (sub?.stripe_customer_id || sub?.stripe_subscription_id) {
        useSubscriptionStore.getState().setStripeInfo(
          sub.stripe_customer_id,
          sub.stripe_subscription_id
        );
      }

      // STEP 4: Fetch current cycle usage
      try {
        const { data: usage } = await supabase
          .from("prompt_usage")
          .select("used")
          .eq("user_id", userId)
          .order("cycle_start", { ascending: false })
          .limit(1)
          .single();

        if (usage) {
          useSubscriptionStore.setState({ promptsUsed: usage.used });
        }
      } catch (usageErr) {
        // Usage fetch is not critical, don't fail the whole sync
        console.warn("⚠️ Could not fetch usage data:", usageErr);
      }

      return plan;
    } catch (err) {
      console.error("❌ Error syncing subscription:", err);
      useSubscriptionStore.getState().setPlan("Free");
      return "Free";
    }
  }

  /**
   * Force sync - clears cache and fetches fresh
   */
  static async forceSyncForUser(passedUserId?: string): Promise<PlanName> {
    console.log("🔄 Force syncing subscription...");
    useSubscriptionStore.getState().markStale();
    return this.syncForUser(passedUserId);
  }

  /**
   * Get the current auth user ID directly from Supabase
   */
  static async getAuthUserId(): Promise<string | null> {
    return getAuthUserId();
  }

  static async incrementUsage(userId: string, count = 1) {
    const state = useSubscriptionStore.getState();
    const newUsed = state.promptsUsed + count;
    useSubscriptionStore.setState({ promptsUsed: newUsed });

    // Use auth user ID for database operations
    const authUserId = await getAuthUserId();
    const actualUserId = authUserId || userId;

    await supabase.rpc("increment_prompt_usage", {
      p_user_id: actualUserId,
      p_increment: count,
    });
  }

  static getIntegrationLimit(): number {
    return useSubscriptionStore.getState().getIntegrationLimit();
  }

  static isPaidPlan(): boolean {
    return useSubscriptionStore.getState().isPaidPlan();
  }
}
