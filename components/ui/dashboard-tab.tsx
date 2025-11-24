import { useMemo, useState, useEffect } from "react";
import { useAuth } from "@/lib/useAuth";
import { useSubscriptionStore, PLANS, PlanName } from "@/lib/store/useSubscriptionStore";
import { UsageService, UsageStats, UsageHistory } from "@/lib/services/usage-service";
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
  Hourglass,
  Rocket,
  Sparkles,
  FlaskConical,
  TrendingUp,
  Star,
  CheckCircle,
  Settings,
  BarChart3,
  Download,
  Gift,
  Calendar,
  Users,
  Shield,
  CreditCard,
  ExternalLink,
  TrendingDown,
  Award,
  Globe,
  Clock,
} from "lucide-react";
import { SubscriptionWindow } from "./subscription-window";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "./dialog";

export function DashboardTab() {
  // ---------------------------------------------------------------------------
  // Real usage data from backend
  // ---------------------------------------------------------------------------
  const { user } = useAuth();
  const username = user?.full_name || "User";
  const avatarUrl = user?.avatar_url || "/icon.png";
  const { plan } = useSubscriptionStore();
  const currentPlan = PLANS[plan];
  
  // State for usage data
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [usageHistory, setUsageHistory] = useState<UsageHistory[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch usage data on mount
  useEffect(() => {
    if (user) {
      loadUsageData();
    }
  }, [user]);

  const loadUsageData = async () => {
    try {
      setLoading(true);
      const [stats, history] = await Promise.all([
        UsageService.getUsageStats(),
        UsageService.getUsageHistory(10),
      ]);
      setUsageStats(stats);
      setUsageHistory(history);
    } catch (error) {
      console.error('Failed to load usage data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Use real data or fallback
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

  const [showPlans, setShowPlans] = useState(false);
  const [showManagePlan, setShowManagePlan] = useState(false);

  // Check if user is on a paid plan
  const isPaidUser = plan === "Starter" || plan === "Plus" || plan === "Pro";
  const isTrialUser = plan === "Trial" || plan === "Free";

  // ---------------------------------------------------------------------------
  // Tier-specific features and data
  // ---------------------------------------------------------------------------
  const getTierFeatures = () => {
    switch (plan) {
      case "Pro":
        return [
          { icon: Shield, label: "White-label options", active: true },
          { icon: Globe, label: "Custom integrations", active: true },
          { icon: Users, label: "Team collaboration", active: true },
          { icon: BarChart3, label: "Advanced analytics", active: true },
        ];
      case "Plus":
        return [
          { icon: Download, label: "Export capabilities", active: true },
          { icon: ExternalLink, label: "API access", active: true },
          { icon: BarChart3, label: "Advanced dashboard", active: true },
          { icon: Clock, label: "Priority support", active: true },
        ];
      case "Starter":
        return [
          { icon: BarChart3, label: "Usage analytics", active: true },
          { icon: CheckCircle, label: "Basic dashboard", active: true },
          { icon: Clock, label: "Email support", active: true },
        ];
      default:
        return [];
    }
  };

  const getMockAnalytics = () => {
    if (!isPaidUser) return null;
    
    return {
      weeklyUsage: Math.floor(Math.random() * 50) + 20,
      efficiency: Math.floor(Math.random() * 30) + 70,
      topCategory: "Content Writing",
      saved: Math.floor(Math.random() * 10) + 5,
    };
  };

  const analytics = getMockAnalytics();

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------
  const renderUsageBox = (label: string, value: string | number, trend?: "up" | "down") => (
    <div className="flex flex-col items-center justify-center rounded-md border border-border bg-card py-4 px-3 text-center">
      <div className="flex items-center gap-1">
        <span className="text-lg font-semibold text-card-foreground">{value}</span>
        {trend && (
          <div className={`${trend === "up" ? "text-green-500" : "text-red-500"}`}>
            {trend === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          </div>
        )}
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );

  const renderPremiumFeatures = () => {
    if (isTrialUser) return null;

    const features = getTierFeatures();
    
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-medium text-foreground">Premium Features</h3>
          <Badge className="border-primary/20 bg-primary/10 text-primary">Active</Badge>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="flex items-center gap-2 p-2 rounded-lg border border-border/50 bg-muted/30"
              >
                <Icon className="h-3 w-3 text-primary" />
                <span className="text-xs font-medium text-foreground truncate">
                  {feature.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderAnalytics = () => {
    if (!isPaidUser || !analytics) return null;

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-medium text-foreground">Usage Analytics</h3>
          <Badge className="border-green-100 bg-green-50 text-green-600">This Week</Badge>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {renderUsageBox("Weekly Usage", `${analytics.weeklyUsage}%`, "up")}
          {renderUsageBox("Efficiency", `${analytics.efficiency}%`, "up")}
          {renderUsageBox("Top Category", analytics.topCategory)}
          {renderUsageBox("Hours Saved", `${analytics.saved}h`, "up")}
        </div>
      </div>
    );
  };

  const renderManagePlanDialog = () => (
    <Dialog open={showManagePlan} onOpenChange={setShowManagePlan}>
      <DialogContent className="max-w-md p-6">
        <DialogTitle>Manage Your Plan</DialogTitle>
        <DialogDescription>
          Manage your {plan} subscription and billing preferences
        </DialogDescription>
        
        <div className="space-y-4">
          {/* Current Plan Info */}
          <div className="p-4 border rounded-lg bg-muted/30">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-foreground">{plan} Plan</h3>
              <Badge className="border-primary/20 bg-primary/10 text-primary">Current</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              ${currentPlan.price}/month • {currentPlan.promptLimit.toLocaleString()} prompts
            </p>
            <div className="text-xs text-muted-foreground">
              Next billing: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
            </div>
          </div>

          {/* Management Options */}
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
              Change Billing Cycle
            </Button>
            <Button variant="outline" className="w-full justify-start" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Subscription Settings
            </Button>
          </div>

          {/* Upgrade Option */}
          {plan !== "Pro" && (
            <div className="border-t pt-4">
              <Button 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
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
      {/* ------------------------------------------------------------------- */}
      {/* User Profile                                                        */}
      {/* ------------------------------------------------------------------- */}
      <div className="flex items-center gap-4 rounded-lg border border-border bg-muted/30 p-4">
        <Avatar className="h-14 w-14 border border-gray-200 shadow-sm">
          <AvatarImage src={avatarUrl} alt={username} />
          <AvatarFallback>{username[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{username}</p>
          {/* ----------------------------------------------------------------- */}
          {/* Plan badge –  subtle gradient + ring based on plan                */}
          {/* ----------------------------------------------------------------- */}
          {(() => {
            // plan-specific meta: styles & icon component
            const common =
              "mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset shadow-inner backdrop-blur-sm";
            const meta: Record<PlanName, { classes: string; Icon: React.FC<any> }> = {
              Trial: {
                classes: `${common} bg-gradient-to-r from-rose-200/70 to-rose-400/60 text-rose-900 ring-rose-300/80 dark:from-rose-800/60 dark:to-rose-600/50 dark:text-rose-100 dark:ring-rose-500/60`,
                Icon: FlaskConical,
              },
              Starter: {
                classes: `${common} bg-gradient-to-r from-sky-200/70 to-sky-400/60 text-sky-900 ring-sky-300/80 dark:from-sky-800/60 dark:to-sky-600/50 dark:text-sky-100 dark:ring-sky-500/60`,
                Icon: Rocket,
              },
              Plus: {
                classes: `${common} bg-gradient-to-r from-violet-200/70 to-violet-400/60 text-violet-900 ring-violet-300/80 dark:from-violet-800/60 dark:to-violet-600/50 dark:text-violet-100 dark:ring-violet-500/60`,
                Icon: Sparkles,
              },
              Pro: {
                classes: `${common} bg-gradient-to-r from-emerald-200/70 to-emerald-400/60 text-emerald-900 ring-emerald-300/80 dark:from-emerald-800/60 dark:to-emerald-600/50 dark:text-emerald-100 dark:ring-emerald-500/60`,
                Icon: Crown,
              },
              Free: {
                classes: `${common} bg-gradient-to-r from-gray-200/70 to-gray-300/60 text-gray-900 ring-gray-300/80 dark:from-gray-700/60 dark:to-gray-600/50 dark:text-gray-100 dark:ring-gray-500/60`,
                Icon: Crown,
              },
            } as const;

            const { classes, Icon } = meta[plan] || {
              classes: `${common} bg-gray-100 text-gray-700 ring-gray-200`,
              Icon: Crown,
            };

            return (
              <Badge className={classes}>
                <Icon className="h-3 w-3 opacity-80" />
                {plan} Plan
              </Badge>
            );
          })()}
        </div>
      </div>

      <Separator />

      {/* ------------------------------------------------------------------- */}
      {/* Daily Usage                                                         */}
      {/* ------------------------------------------------------------------- */}
      <div className="space-y-4">
        <div className="flex items-center justify-center gap-2">
          <h3 className="text-sm font-medium text-foreground">
            {isPaidUser ? "Monthly Usage" : "Daily Usage"}
          </h3>
          <Badge className="border-green-100 bg-green-50 text-green-600">Live</Badge>
        </div>

        {/* Usage boxes */}
        <div className="grid grid-cols-3 gap-2">
          {renderUsageBox("Used", currentUsage)}
          {renderUsageBox("Remaining", dailyLimit - currentUsage)}
          {renderUsageBox("Complete", `${percentUsed.toFixed(0)}%`)}
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <Progress
            value={percentUsed}
            className="h-2 w-full bg-muted"
            indicatorClassName={indicatorColor}
          />
          <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
            <span className="text-foreground/70">
              {currentUsage}/{dailyLimit} prompts
            </span>
            <span></span>
            <span>
              0/{dailyLimit}
            </span>
          </div>
        </div>

        {/* Warning */}
        {usageWarning && (
          <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
            You have used {percentUsed.toFixed(0)}% of {isPaidUser ? "this month's" : "today's"} limit.
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* Usage Stats (Today & This Month)                                   */}
      {/* ------------------------------------------------------------------- */}
      {usageStats && (
        <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-foreground">Usage Details</h3>
            <Badge variant="secondary" className="text-[10px]">
              {usageStats.lastUsed ? UsageService.formatRelativeTime(usageStats.lastUsed) : 'Never used'}
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground mb-1">Today</p>
              <p className="text-lg font-semibold text-foreground">{usageStats.promptsUsedToday}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {UsageService.formatTokenCount(usageStats.tokensUsedToday)} tokens
              </p>
            </div>
            
            <div className="rounded-md border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground mb-1">This Month</p>
              <p className="text-lg font-semibold text-foreground">{usageStats.promptsUsedThisMonth}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {UsageService.formatTokenCount(usageStats.tokensUsedThisMonth)} tokens
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* Recent Activity (Last 5-10 prompts)                                */}
      {/* ------------------------------------------------------------------- */}
      {usageHistory.length > 0 && (
        <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-foreground">Recent Activity</h3>
            <Badge variant="secondary" className="text-[10px]">Last {usageHistory.length}</Badge>
          </div>
          
          <div className="space-y-2 max-h-[200px] overflow-y-auto">
            {usageHistory.map((entry) => (
              <div 
                key={entry.id}
                className="flex items-center justify-between rounded-md border border-border/50 bg-card/50 p-2 text-xs"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className="flex-shrink-0 w-2 h-2 rounded-full bg-primary/60"></div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">
                      {entry.model}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {entry.provider} • {UsageService.formatRelativeTime(entry.timestamp)}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[10px] flex-shrink-0">
                  {UsageService.formatTokenCount(entry.tokensUsed)}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* Premium Features & Analytics (only for paid users)                 */}
      {/* ------------------------------------------------------------------- */}
      {renderPremiumFeatures()}
      {renderAnalytics()}

      {/* ------------------------------------------------------------------- */}
      {/* Upgrade / Booster display                                           */}
      {/* ------------------------------------------------------------------- */}
      {percentUsed > 80 && (
        isPaidUser ? (
          // Booster pack for paid users running low
          <div className="relative rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border border-amber-200 dark:border-amber-800 p-4 overflow-hidden">
            <div className="relative z-10 space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-600" />
                <h3 className="text-sm font-semibold text-foreground">Need More Power?</h3>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">100 extra prompts</p>
                  <p className="text-xs text-muted-foreground">Valid until next billing cycle</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-foreground">$4.99</div>
                  <Button size="sm" className="mt-1 bg-amber-600 text-white hover:bg-amber-700 text-xs">
                    Add Boost
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Subscription window for trial/free users
          <SubscriptionWindow
            currentPlan={plan}
            onSelect={(p: PlanName) => console.log("select plan", p)}
          />
        )
      )}

      {/* ------------------------------------------------------------------- */}
      {/* Footer                                                              */}
      {/* ------------------------------------------------------------------- */}
      <div>
        {isTrialUser ? (
          <Dialog open={showPlans} onOpenChange={setShowPlans}>
            {/* Productivity Impact Card */}
            <div className="relative mb-4 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-blue-950/20 dark:via-background dark:to-indigo-950/20 border border-blue-100 dark:border-blue-900/20 p-6">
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
                
                {/* Upgrade Button */}
                <div className="mt-6 pt-4 border-t border-border/50">
                  <DialogTrigger asChild>
                    <Button className="relative w-full bg-primary text-primary-foreground hover:bg-primary/90 h-11 font-semibold">
                      <span className="mx-auto">Upgrade Now</span>
                      <ArrowUpRight className="absolute right-4 h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                </div>
              </div>
              
              {/* Subtle background pattern */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute -top-4 -right-4 h-24 w-24 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 blur-xl"></div>
                <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 blur-xl"></div>
              </div>
            </div>

            <DialogContent className="max-w-md p-4">
              <DialogTitle className="sr-only">Upgrade Plan</DialogTitle>
              <DialogDescription className="sr-only">Choose a subscription tier</DialogDescription>
              <SubscriptionWindow
                currentPlan={plan}
                onSelect={(p: PlanName) => {
                  console.log("choose plan", p);
                  setShowPlans(false);
                }}
              />
            </DialogContent>
          </Dialog>
        ) : (
          // Premium user management options
          <div className="space-y-3">
            {/* Plan satisfaction check for premium users */}
            {plan !== "Pro" && (
              <div className="relative rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/20 dark:to-purple-950/20 border border-violet-200 dark:border-violet-800 p-4 overflow-hidden">
                <div className="relative z-10 space-y-3">
                  <div className="flex items-center gap-2">
                    <Gift className="h-5 w-5 text-violet-600" />
                    <h3 className="text-sm font-semibold text-foreground">Unlock More Power</h3>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">Upgrade to {plan === "Starter" ? "Plus" : "Pro"}</p>
                      <p className="text-xs text-muted-foreground">Get advanced features & higher limits</p>
                    </div>
                    <Button 
                      size="sm" 
                      className="bg-violet-600 text-white hover:bg-violet-700 text-xs"
                      onClick={() => setShowPlans(true)}
                    >
                      Upgrade
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Manage Plan Button */}
            <Button 
              className="relative w-full bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => setShowManagePlan(true)}
            >
              <Settings className="absolute left-4 h-4 w-4" />
              <span className="mx-auto">Manage Plan</span>
              <ArrowUpRight className="absolute right-4 h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Manage Plan Dialog */}
      {renderManagePlanDialog()}

      {/* Upgrade Plans Dialog for Premium Users */}
      <Dialog open={showPlans} onOpenChange={setShowPlans}>
        <DialogContent className="max-w-md p-4">
          <DialogTitle className="sr-only">Upgrade Plan</DialogTitle>
          <DialogDescription className="sr-only">Choose a subscription tier</DialogDescription>
          <SubscriptionWindow
            currentPlan={plan}
            onSelect={(p: PlanName) => {
              console.log("choose plan", p);
              setShowPlans(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
