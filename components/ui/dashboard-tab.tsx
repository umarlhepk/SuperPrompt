import { useMemo, useState, useEffect } from "react";
import { useAuth } from "@/lib/useAuth";
import { useSubscriptionStore, PLANS, PlanName, PLUS_FEATURES } from "@/lib/store/useSubscriptionStore";
import { UsageService, UsageStats } from "@/lib/services/usage-service";
import { SubscriptionService } from "@/lib/services/subscription-service";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "./avatar";
import { Badge } from "./badge";
import { Button } from "./button";
import { Progress } from "./progress";
import { Separator } from "./separator";
import {
  ArrowUpRight,
  Crown,
  Zap,
  Sparkles,
  Rocket,
  Check,
  Settings,
  CreditCard,
  Download,
  Calendar,
  TrendingUp,
  Cpu,
  Layers,
} from "lucide-react";
import { SubscriptionWindow } from "./subscription-window";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "./dialog";

export function DashboardTab() {
  const { user } = useAuth();
  const username = user?.full_name || "User";
  const avatarUrl = user?.avatar_url || "/icon.png";
  const { plan, isLoading: isPlanLoading } = useSubscriptionStore();
  const currentPlan = PLANS[plan];

  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPlans, setShowPlans] = useState(false);
  const [showManagePlan, setShowManagePlan] = useState(false);

  const isPaidUser = plan === "Starter" || plan === "Plus" || plan === "Pro";
  const isFreeUser = plan === "Free";

  /**
   * Opens the website with session transfer - the content script on the website
   * will receive the session from the extension and log the user in automatically.
   */
  const openWebsiteWithSession = async (path: string) => {
    const url = `https://www.nueprompt.com${path}`;

    // First, open the tab
    const newTab = window.open(url, "_blank");

    // If tab opened successfully, try to inject the session after a short delay
    // The content script on the website will handle receiving the session
    if (newTab) {
      console.log('🔗 Opening website:', url);
      console.log('📤 Session will be synced by content script on website');
    }
  };

  // Force sync subscription on mount to ensure fresh data
  // The subscription service gets auth user ID directly from Supabase
  useEffect(() => {
    if (user) {
      console.log('🔄 Dashboard: Forcing subscription sync...');
      SubscriptionService.forceSyncForUser()
        .then((plan) => {
          console.log('✅ Dashboard: Subscription synced, plan:', plan);
          loadUsageData();
        })
        .catch(console.error);
    }
  }, [user]);

  const loadUsageData = async () => {
    try {
      setLoading(true);
      const stats = await UsageService.getUsageStats();
      setUsageStats(stats);
    } catch (error) {
      console.error('Failed to load usage data:', error);
      setUsageStats({
        promptsUsedToday: 0,
        promptsUsedThisMonth: 0,
        remainingQuota: currentPlan.promptLimit,
        totalQuota: currentPlan.promptLimit,
        percentUsed: 0,
        tokensUsedToday: 0,
        tokensUsedThisMonth: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const currentUsage = usageStats?.promptsUsedThisMonth || 0;
  const dailyLimit = usageStats?.totalQuota || currentPlan.promptLimit;
  const percentUsed = usageStats?.percentUsed || 0;
  const indicatorColor =
    percentUsed < 60
      ? "bg-green-600"
      : percentUsed < 80
        ? "bg-amber-500"
        : "bg-red-600";

  const usageWarning = useMemo(() => percentUsed > 80, [percentUsed]);

  const renderUsageBox = (label: string, value: string | number) => (
    <div className="flex flex-col items-center justify-center rounded-md border border-border bg-card py-4 px-3 text-center">
      <span className="text-lg font-semibold text-card-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );

  // Premium features: ONLY "Advanced AI Models" and "Unlimited Integrations"
  const renderPlusFeatures = () => {
    if (!isPaidUser) return null;

    return (
      <div className="space-y-3 pt-2">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">Included in your plan</h3>

        <div className="grid grid-cols-1 gap-2">
          {/* Advanced AI Models */}
          <div className="group flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
            <div className="rounded-md bg-primary/10 p-2 group-hover:bg-primary/15 transition-colors">
              <Cpu className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground">Reasoning</span>
          </div>

          {/* Unlimited Integrations */}
          <div className="group flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
            <div className="rounded-md bg-primary/10 p-2 group-hover:bg-primary/15 transition-colors">
              <Layers className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground">Unlimited Integrations</span>
          </div>
        </div>
      </div>
    );
  };

  // Plan badge - blue theme
  const getPlanBadgeStyle = () => {
    const common = "mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset shadow-inner backdrop-blur-sm";

    switch (plan) {
      case "Free":
        return {
          classes: `${common} bg-gradient-to-r from-gray-200/70 to-gray-300/60 text-gray-700 ring-gray-300/80 dark:from-gray-700/60 dark:to-gray-600/50 dark:text-gray-200 dark:ring-gray-500/60`,
          Icon: Rocket,
        };
      case "Starter":
      case "Plus":
      case "Pro":
        return {
          classes: `${common} bg-gradient-to-r from-blue-200/70 to-blue-400/60 text-blue-900 ring-blue-300/80 dark:from-blue-800/60 dark:to-blue-600/50 dark:text-blue-100 dark:ring-blue-500/60`,
          Icon: plan === "Pro" ? Crown : Sparkles,
        };
    }
  };

  const planBadge = getPlanBadgeStyle();

  const renderManagePlanDialog = () => (
    <Dialog open={showManagePlan} onOpenChange={setShowManagePlan}>
      <DialogContent className="max-w-md p-6">
        <DialogTitle>Manage Your Plan</DialogTitle>
        <DialogDescription>
          Manage your {plan} subscription and billing preferences
        </DialogDescription>

        <div className="space-y-4">
          <div className="p-4 border rounded-lg bg-muted/30">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-foreground">{plan} Plan</h3>
              <Badge className="border-blue-200 bg-blue-50 text-blue-700">Current</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              ${currentPlan.price}/month • {currentPlan.promptLimit.toLocaleString()} prompts
            </p>
          </div>

          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start" size="sm">
              <CreditCard className="h-4 w-4 mr-2" />
              Update Payment Method
            </Button>
            <Button variant="outline" className="w-full justify-start" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Download Invoices
            </Button>
            <Button variant="outline" className="w-full justify-start" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Billing History
            </Button>
            <Button variant="outline" className="w-full justify-start" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Subscription Settings
            </Button>
          </div>

          {plan !== "Pro" && (
            <div className="border-t pt-4">
              <Button
                className="w-full bg-blue-600 text-white hover:bg-blue-700"
                onClick={() => {
                  setShowManagePlan(false);
                  setShowPlans(true);
                }}
              >
                <Crown className="h-4 w-4 mr-2" />
                Upgrade Plan
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="space-y-5 bg-background p-4 text-foreground">
      {/* User Profile */}
      <div className="flex items-center gap-4 rounded-lg border border-border bg-muted/30 p-4">
        {isPlanLoading ? (
          <div className="flex items-center gap-4 w-full animate-pulse">
            <div className="h-14 w-14 rounded-full bg-muted-foreground/10"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 bg-muted-foreground/10 rounded"></div>
              <div className="h-5 w-24 bg-muted-foreground/10 rounded"></div>
            </div>
          </div>
        ) : (
          <>
            <Avatar className="h-14 w-14 border border-gray-200 shadow-sm">
              <AvatarImage src={avatarUrl} alt={username} />
              <AvatarFallback>{username[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{username}</p>
              <Badge className={planBadge.classes}>
                <planBadge.Icon className="h-3 w-3 opacity-80" />
                {plan} Plan
              </Badge>
            </div>
          </>
        )}
      </div>

      <Separator />

      {/* Usage Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-center gap-2">
          <h3 className="text-sm font-medium text-foreground">Monthly Usage</h3>
          <Badge className="border-green-100 bg-green-50 text-green-600 text-[10px]">
            {currentUsage}/{dailyLimit}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {renderUsageBox("Used", currentUsage)}
          {renderUsageBox("Remaining", Math.max(0, dailyLimit - currentUsage))}
        </div>

        <div className="space-y-1">
          <Progress
            value={percentUsed}
            className="h-2 w-full bg-muted"
            indicatorClassName={indicatorColor}
          />
          <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
            <span>{Math.round(percentUsed)}% used</span>
            <span>{currentPlan.promptLimit} limit</span>
          </div>
        </div>

        {usageWarning && (
          <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
            <Zap className="h-4 w-4" />
            You've used {percentUsed.toFixed(0)}% of your monthly limit.
          </div>
        )}
      </div>

      {/* Plus Features - Only for paid users */}
      {renderPlusFeatures()}

      {/* Upgrade CTA for Free Users - BLUE theme */}
      {isFreeUser && (
        <Dialog open={showPlans} onOpenChange={setShowPlans}>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-blue-950/20 dark:via-background dark:to-indigo-950/20 border border-blue-100 dark:border-blue-900/20 p-6">
            <div className="relative z-10">
              <div className="flex items-start gap-4">
                <div className="shrink-0 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 p-3 shadow-lg">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 space-y-2">
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">
                    Join thousands who've 10x their productivity
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Transform your workflow with AI-powered prompts that adapt to your needs. Save hours daily and achieve more with less effort.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border/50">
                <DialogTrigger asChild>
                  <Button className="relative w-full bg-blue-600 text-white hover:bg-blue-700 h-11 font-semibold">
                    <span className="mx-auto">Upgrade Now</span>
                    <ArrowUpRight className="absolute right-4 h-4 w-4" />
                  </Button>
                </DialogTrigger>
              </div>
            </div>

            <div className="absolute inset-0 opacity-20">
              <div className="absolute -top-4 -right-4 h-24 w-24 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-gradient-to-br from-indigo-400 to-blue-500 blur-xl"></div>
            </div>
          </div>

          <DialogContent className="max-w-md p-4">
            <DialogTitle className="sr-only">Upgrade Plan</DialogTitle>
            <DialogDescription className="sr-only">Choose your subscription</DialogDescription>
            <SubscriptionWindow
              currentPlan={plan}
              onSelect={(p: PlanName) => {
                // Redirect to pricing page with session
                openWebsiteWithSession("/pricing");
                setShowPlans(false);
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Manage Plan for Paid Users */}
      {isPaidUser && (
        <Button
          variant="outline"
          className="w-full h-10 border-border/60 hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-all duration-200"
          onClick={() => openWebsiteWithSession("/billing")}
        >
          <Settings className="h-4 w-4 mr-2" />
          Manage Plan
        </Button>
      )}

      {renderManagePlanDialog()}

      <Dialog open={showPlans} onOpenChange={setShowPlans}>
        <DialogContent className="max-w-md p-4">
          <DialogTitle className="sr-only">Upgrade Plan</DialogTitle>
          <DialogDescription className="sr-only">Choose a subscription tier</DialogDescription>
          <SubscriptionWindow
            currentPlan={plan}
            onSelect={(p: PlanName) => {
              // Redirect to pricing page with session
              openWebsiteWithSession("/pricing");
              setShowPlans(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
