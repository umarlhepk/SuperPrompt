import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../card';
import { Button } from '../button';
import { LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../../lib/auth/auth-context';

interface UserProfileCardProps {
  onLogout?: () => void;
  onSettings?: () => void;
}

export function UserProfileCard({ onLogout, onSettings }: UserProfileCardProps) {
  const { user, signOut, isLoading } = useAuth();
  
  const handleLogout = async () => {
    try {
      await signOut();
      onLogout?.();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };
  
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
  
  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Profile</CardTitle>
        <CardDescription>Manage your account</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4">
          <Avatar>
            <AvatarImage src={avatarUrl} alt={name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium leading-none">{name}</p>
            <p className="text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
        
        <div className="mt-4 flex space-x-2">
          {onSettings && (
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={onSettings}
            >
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={handleLogout}
            disabled={isLoading}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Log out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
} 