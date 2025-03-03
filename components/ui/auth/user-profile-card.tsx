import React from 'react';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '../avatar';
import { Card, CardContent } from '../card';
import { Crown } from 'lucide-react';
import { Badge } from '../badge';
import { useAuth } from '../../../lib/auth/auth-context';
import { ShineBorder } from '../shine-border';

export function UserProfileCard() {
  const { user } = useAuth();
  
  if (!user) return null;
  
  // Extract user information
  const email = user.email || '';
  const name = user.user_metadata?.full_name || user.user_metadata?.name || email.split('@')[0];
  const avatarUrl = user.user_metadata?.avatar_url;
  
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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14 border-2 border-primary/20 bg-primary/10">
              <AvatarImage src={avatarUrl} alt={name} />
              <AvatarFallback className="bg-primary/10 text-primary font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <h3 className="text-lg font-medium">{name}</h3>
              <p className="text-sm text-muted-foreground">{email}</p>
            </div>
            
            {isPremium ? (
              <div className="relative">
                <ShineBorder>
                  <Badge variant="default" className="bg-gradient-to-r from-amber-500 to-yellow-300 text-black px-3 py-1 flex items-center gap-1">
                    <Crown className="h-3.5 w-3.5" />
                    PRO
                  </Badge>
                </ShineBorder>
              </div>
            ) : (
              <Badge variant="outline" className="px-3 py-1">
                Free
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
} 