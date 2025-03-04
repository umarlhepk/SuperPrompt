import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '../card';
import { Crown } from 'lucide-react';
import { Badge } from '../badge';
import { useAuth } from '../../../lib/auth/auth-context';
import { ShineBorder } from '../shine-border';

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3 },
};

export function UserProfileCard() {
  const { user } = useAuth();
  
  if (!user) return null;
  
  // Extract user information
  const email = user.email || '';
  const name = user.user_metadata?.full_name || user.user_metadata?.name || email.split('@')[0];
  
  // Get initials for avatar fallback
  const initials = name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
  
  // Check if user is premium (this would come from your user data)
  const isPremium = user.user_metadata?.subscription_tier === 'pro';
  
  return (
    <motion.div {...fadeInUp}>
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full text-primary font-semibold text-lg">
              {initials}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold">{name}</h3>
                {isPremium ? (
                  <ShineBorder 
                    borderRadius="0.5rem"
                    color="rgba(59, 130, 246, 0.5)"
                    animate={true}
                    className="overflow-hidden"
                  >
                    <Badge className="gap-1 bg-primary/10 text-primary border-0 font-semibold">
                      <Crown className="-ms-0.5 opacity-80" size={12} strokeWidth={2.5} aria-hidden="true" />
                      PRO
                    </Badge>
                  </ShineBorder>
                ) : (
                  <Badge 
                    variant="outline" 
                    className="text-xs font-medium bg-muted/30 text-muted-foreground border-muted/40 hover:bg-muted/40 transition-colors"
                  >
                    FREE
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground text-xs">{email}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
} 