import React, { useState } from "react";
import { Button } from "./button";
import { Switch } from "./switch";
import { PLANS, PlanName } from "@/lib/store/useSubscriptionStore";
import { Rocket, Crown, Sparkles, Star, Check, TrendingUp, CheckCircle } from "lucide-react";

interface SubscriptionWindowProps {
  currentPlan: PlanName;
  onSelect: (plan: PlanName) => void;
}

export function SubscriptionWindow({ currentPlan, onSelect }: SubscriptionWindowProps) {
  const planOrder: PlanName[] = ["Starter", "Plus", "Pro"];
  const [yearly, setYearly] = useState(false);

  // Add CSS for subtle border glow animation
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes subtleGlow {
        0%, 100% {
          box-shadow: 
            0 0 0 1px hsla(var(--primary), 0.3),
            0 0 8px hsla(var(--primary), 0.15),
            0 0 16px hsla(var(--primary), 0.08);
        }
        50% {
          box-shadow: 
            0 0 0 1px hsla(var(--primary), 0.5),
            0 0 12px hsla(var(--primary), 0.25),
            0 0 24px hsla(var(--primary), 0.12);
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const getPrice = (price: number) => {
    if (yearly) {
      // 20% discount then round then make .99
      const yearlyRaw = price * 12 * 0.8;
      const val = Math.floor(yearlyRaw) - 0.01;
      return val.toFixed(2);
    }
    return price.toFixed(2);
  };

  return (
    <div className="h-full max-h-full w-full max-w-full flex flex-col space-y-2 bg-background overflow-hidden">
      {/* Billing toggle */}
      <div className="flex items-center justify-center gap-3 flex-shrink-0">
        <Switch
          checked={yearly}
          onCheckedChange={setYearly}
          className="data-[state=checked]:bg-primary transition-all duration-300"
        />
        <span className="flex items-center gap-2 text-sm font-medium text-foreground">
          Annual billing
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${
              yearly ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            Save 20%
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-1.5 flex-1 min-h-0 overflow-hidden">
        {planOrder.map((p) => {
          const plan = PLANS[p];
          const active = currentPlan === p;
          const planIcons: Record<PlanName, React.ReactNode> = {
            Starter: <Sparkles className="h-4 w-4 text-primary" />,
            Plus: <Rocket className="h-4 w-4 text-primary" />,
            Pro: <Crown className="h-4 w-4 text-primary" />,
            Trial: <Rocket className="h-4 w-4" />, // unused
            Free: <Rocket className="h-4 w-4" />, // unused
          };
          return (
            <div
              key={p}
              className={`relative rounded-xl border p-4 transition-all duration-300 box-border w-full ${
                active 
                  ? "border-primary bg-primary/5 dark:bg-primary/10" 
                  : "border-border/60 bg-card hover:bg-accent/10 dark:border-border/40 dark:bg-card"
              } ${p === "Plus" ? "border-primary/50 bg-gradient-to-br from-primary/5 via-background to-primary/10" : ""}`}
              style={{ width: "100%" }}
            >
              {p === "Plus" && (
                <div 
                  className="absolute inset-0 rounded-xl"
                  style={{
                    animation: 'subtleGlow 4s ease-in-out infinite'
                  }}
                ></div>
              )}
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
                  {planIcons[p]} {plan.name}
                </div>
                <ul className="space-y-1 text-sm text-muted-foreground mb-3">
                  <li className="flex items-start gap-2">
                    <div className="rounded-full bg-primary/10 p-0.5 mt-0.5">
                      <Check className="h-3 w-3 text-primary" />
                    </div>
                    <span className="text-foreground font-medium">{plan.promptLimit.toLocaleString()} AI prompts per month</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="rounded-full bg-primary/10 p-0.5 mt-0.5">
                      <Check className="h-3 w-3 text-primary" />
                    </div>
                    <span className="text-foreground font-medium">{plan.templateLimit} custom prompt templates</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="rounded-full bg-primary/10 p-0.5 mt-0.5">
                      <Check className="h-3 w-3 text-primary" />
                    </div>
                    <span className="text-foreground font-medium">Priority support & updates</span>
                  </li>
                </ul>
                <div className="flex items-center justify-between p-3 bg-card/50 rounded-xl border border-border/50">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-bold text-foreground">${getPrice(plan.price)}</span>
                      <span className="text-xs text-muted-foreground">{yearly ? "/year" : "/month"}</span>
                    </div>
                    {yearly && (
                      <span className="text-xs font-medium text-primary">Save 20%</span>
                    )}
                  </div>
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-4" onClick={() => onSelect(p)}>
                    {active ? "Current Plan" : `Choose ${plan.name}`}
                  </Button>
                </div>
              </div>
              
              {p === "Plus" && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-primary/80 px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-xl border border-primary/20">
                  <Star className="h-3.5 w-3.5 fill-current" /> 
                  <span className="tracking-wide">POPULAR</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
} 