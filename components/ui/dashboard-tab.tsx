import { useMemo, useState } from "react";
import { useAuth } from "@/lib/useAuth";
import { useSubscriptionStore, PLANS, PlanName } from "@/lib/store/useSubscriptionStore";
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
} from "lucide-react";
import { SubscriptionWindow } from "./subscription-window";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "./dialog";

export function DashboardTab() {
  // ---------------------------------------------------------------------------
  // Mocked data – replace with live data hooks when available
  // ---------------------------------------------------------------------------
  const { user } = useAuth();
  const username = user?.full_name || "User";
  const avatarUrl = user?.avatar_url || "/icon.png";
  const { plan, promptsUsed } = useSubscriptionStore();
  const currentPlan = PLANS[plan];
  const currentUsage = promptsUsed;
  const dailyLimit = currentPlan.promptLimit;
  const percentUsed = (currentUsage / dailyLimit) * 100;
  const indicatorColor =
    percentUsed < 60
      ? "bg-green-600"
      : percentUsed < 80
      ? "bg-amber-500"
      : "bg-red-600";

  const usageWarning = useMemo(() => percentUsed > 80, [percentUsed]);

  const [showPlans, setShowPlans] = useState(false);

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------
  const renderUsageBox = (label: string, value: string | number) => (
    <div className="flex flex-col items-center justify-center rounded-md border border-border bg-card py-4 px-3 text-center">
      <span className="text-lg font-semibold text-card-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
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
          <h3 className="text-sm font-medium text-foreground">Daily Usage</h3>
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
            You have used {percentUsed.toFixed(0)}% of today&apos;s limit.
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* Upgrade / Booster display                                           */}
      {/* ------------------------------------------------------------------- */}
      {percentUsed > 80 && (
        plan === "Starter" || plan === "Plus" || plan === "Pro" ? (
          // Booster pack for paid users
          <div className="space-y-3 rounded-lg border border-primary/20 bg-primary/5 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-foreground">Running Low on Prompts?</h3>
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-foreground/70">100-prompt booster</span>
              <span className="text-2xl font-bold text-foreground">$4.99</span>
            </div>
            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[.98] transition-all">
              <Zap className="mr-2 h-4 w-4" /> Add Booster
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Expires with current cycle
            </p>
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
        {plan === "Trial" || plan === "Free" ? (
          <Dialog open={showPlans} onOpenChange={setShowPlans}>
            <DialogTrigger asChild>
              <Button className="relative w-full bg-primary text-primary-foreground hover:bg-primary/90">
                <span className="mx-auto">Upgrade</span>
                <ArrowUpRight className="absolute right-4 h-4 w-4" />
              </Button>
            </DialogTrigger>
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
          <Button className="relative w-full bg-primary text-primary-foreground hover:bg-primary/90">
            <span className="mx-auto">Manage Plan</span>
            <ArrowUpRight className="absolute right-4 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
