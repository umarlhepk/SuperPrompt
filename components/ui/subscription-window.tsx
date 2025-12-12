import React, { useState } from "react";
import { Button } from "./button";
import { Switch } from "./switch";
import { PLANS, PlanName } from "@/lib/store/useSubscriptionStore";
import { Rocket, Crown, Sparkles, Star, Check } from "lucide-react";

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

  const planIcons: Record<PlanName, React.ReactNode> = {
    Free: <Rocket className="h-3 w-3" />,
    Starter: <Sparkles className="h-3 w-3 text-primary" />,
    Plus: <Rocket className="h-3 w-3 text-primary" />,
    Pro: <Crown className="h-3 w-3 text-primary" />,
  };

  return (
    <div className="h-full max-h-full w-full max-w-full flex flex-col gap-1 bg-background overflow-hidden">
      {/* Billing toggle */}
      <div className="flex items-center justify-center gap-2 flex-shrink-0 py-1">
        <Switch
          checked={yearly}
          onCheckedChange={setYearly}
          className="data-[state=checked]:bg-primary transition-all duration-300"
        />
        <span className="flex items-center gap-1 text-xs font-medium text-foreground">
          Annual billing
          <span
            className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold transition-colors ${
              yearly ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            Save 20%
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-1 flex-1 min-h-0 overflow-hidden">
        {planOrder.map((p) => {
          const plan = PLANS[p];
          const active = currentPlan === p;
          
          return (
            <div
              key={p}
              className={`relative rounded-lg border p-2 transition-all duration-300 box-border w-full ${
                active 
                  ? "border-primary bg-primary/5 dark:bg-primary/10" 
                  : "border-border/60 bg-card hover:bg-accent/10 dark:border-border/40 dark:bg-card"
              } ${p === "Plus" ? "border-primary/50 bg-gradient-to-br from-primary/5 via-background to-primary/10" : ""}`}
              style={{ width: "100%" }}
            >
              {p === "Plus" && (
                <div 
                  className="absolute inset-0 rounded-lg"
                  style={{
                    animation: 'subtleGlow 4s ease-in-out infinite'
                  }}
                ></div>
              )}
              <div className="relative z-10">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground mb-1.5">
                  {planIcons[p]} {plan.name}
                </div>
                <ul className="space-y-0.5 text-xs text-muted-foreground mb-2">
                  <li className="flex items-start gap-1.5">
                    <div className="rounded-full bg-primary/10 p-0.5 mt-0.5">
                      <Check className="h-2.5 w-2.5 text-primary" />
                    </div>
                    <span className="text-foreground font-medium">{plan.promptLimit.toLocaleString()} AI prompts per month</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <div className="rounded-full bg-primary/10 p-0.5 mt-0.5">
                      <Check className="h-2.5 w-2.5 text-primary" />
                    </div>
                    <span className="text-foreground font-medium">Unlimited integrations</span>
                  </li>
                  {p === "Plus" && (
                    <li className="flex items-start gap-1.5">
                      <div className="rounded-full bg-primary/10 p-0.5 mt-0.5">
                        <Check className="h-2.5 w-2.5 text-primary" />
                      </div>
                      <span className="text-foreground font-medium">Advanced AI Models</span>
                    </li>
                  )}
                  {p === "Pro" && (
                    <>
                      <li className="flex items-start gap-1.5">
                        <div className="rounded-full bg-primary/10 p-0.5 mt-0.5">
                          <Check className="h-2.5 w-2.5 text-primary" />
                        </div>
                        <span className="text-foreground font-medium">Advanced AI Models</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <div className="rounded-full bg-primary/10 p-0.5 mt-0.5">
                          <Check className="h-2.5 w-2.5 text-primary" />
                        </div>
                        <span className="text-foreground font-medium">White-label options</span>
                      </li>
                    </>
                  )}
                </ul>
                <div className="flex items-center justify-between p-2 bg-card/50 rounded-lg border border-border/50">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-bold text-foreground">${getPrice(plan.price)}</span>
                      <span className="text-[10px] text-muted-foreground">{yearly ? "/year" : "/month"}</span>
                    </div>
                    {yearly && (
                      <span className="text-[10px] font-medium text-primary">Save 20%</span>
                    )}
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-blue-600 text-white hover:bg-blue-700 font-semibold px-2 text-[10px] h-7" 
                    onClick={() => {
                      // Always redirect to pricing page
                      window.open("https://app.nueprompt.com/pricing", "_blank");
                      onSelect(p);
                    }}
                    disabled={active}
                  >
                    {active ? "Current" : `Choose ${plan.name}`}
                  </Button>
                </div>
              </div>
              
              {p === "Plus" && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-2 py-1 text-[9px] font-bold text-white shadow-lg border border-blue-400/20">
                  <Star className="h-2.5 w-2.5 fill-current" /> 
                  <span className="tracking-wide">POPULAR</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Current plan reference for Free users */}
      {currentPlan === "Free" && (
        <div className="text-center pt-2">
          <p className="text-xs text-muted-foreground">
            Currently on <span className="font-medium text-foreground">Free Plan</span>
            {" "}• {PLANS.Free.promptLimit} prompts/month • 1 integration
          </p>
        </div>
      )}
    </div>
  );
}
