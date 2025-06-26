import { supabase } from "../supabase";
import { useSubscriptionStore, PlanName, PLANS } from "../store/useSubscriptionStore";

export class SubscriptionService {
  static async syncForUser(userId: string) {
    // fetch subscription
    const { data: sub, error } = await supabase
      .from("subscriptions")
      .select("plan_name, expires_at")
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      // eslint-disable-next-line no-console
      console.error("Subscription fetch error", error);
      return;
    }

    const plan: PlanName = (sub?.plan_name as PlanName) || "Trial";
    const expiresAt = sub?.expires_at ?? undefined;
    useSubscriptionStore.getState().setPlan(plan, expiresAt);

    // fetch current cycle usage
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
  }

  static async incrementUsage(userId: string, count = 1) {
    const state = useSubscriptionStore.getState();
    const newUsed = state.promptsUsed + count;
    useSubscriptionStore.setState({ promptsUsed: newUsed });

    await supabase.rpc("increment_prompt_usage", {
      p_user_id: userId,
      p_increment: count,
    });
  }
} 