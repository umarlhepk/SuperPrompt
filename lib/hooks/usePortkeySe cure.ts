/**
 * React Hook for Secure Portkey Integration
 * 
 * Provides secure AI API access with automatic quota management and real-time usage tracking
 */

import { useState, useEffect, useCallback } from 'react';
import { portkeySecureClient, StreamOptions } from '../services/portkey-secure-client';
import { usageTracker, UsageStats } from '../services/usage-tracker';
import { useAuth } from '../useAuth';

export interface UsePortkeySecureReturn {
  // State
  isLoading: boolean;
  error: string | null;
  response: string;
  usageStats: UsageStats | null;
  hasQuota: boolean;
  
  // Actions
  streamChat: (options: Omit<StreamOptions, 'onChunk' | 'onComplete' | 'onError'>) => Promise<void>;
  chat: (messages: Array<{ role: string; content: string }>, model?: string) => Promise<string>;
  clearResponse: () => void;
  clearError: () => void;
  refreshUsage: () => Promise<void>;
  setProvider: (provider: 'openai' | 'anthropic' | 'google') => void;
}

/**
 * Hook for secure Portkey integration
 */
export function usePortkeySecure(): UsePortkeySecureReturn {
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState('');
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);

  // Subscribe to usage updates
  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let unsubscribe: (() => void) | null = null;

    const subscribe = async () => {
      unsubscribe = await usageTracker.subscribeToUsageUpdates({
        onUpdate: (stats) => {
          setUsageStats(stats);
        },
        onQuotaExceeded: () => {
          setError('Quota limit reached. Please upgrade your plan.');
        },
        onError: (err) => {
          console.error('Usage tracking error:', err);
        },
      });
    };

    subscribe();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [isAuthenticated]);

  // Stream chat completion
  const streamChat = useCallback(
    async (options: Omit<StreamOptions, 'onChunk' | 'onComplete' | 'onError'>) => {
      if (!isAuthenticated) {
        setError('Please sign in to use AI features');
        return;
      }

      setIsLoading(true);
      setError(null);
      setResponse('');

      try {
        await portkeySecureClient.streamChatCompletion({
          ...options,
          onChunk: (chunk) => {
            setResponse((prev) => prev + chunk);
          },
          onComplete: () => {
            setIsLoading(false);
          },
          onError: (err) => {
            setError(err.message);
            setIsLoading(false);
          },
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsLoading(false);
      }
    },
    [isAuthenticated]
  );

  // Non-streaming chat completion
  const chat = useCallback(
    async (
      messages: Array<{ role: string; content: string }>,
      model = 'gpt-4o-mini'
    ): Promise<string> => {
      if (!isAuthenticated) {
        setError('Please sign in to use AI features');
        throw new Error('Not authenticated');
      }

      setIsLoading(true);
      setError(null);
      setResponse('');

      try {
        const result = await portkeySecureClient.chatCompletion(messages, model);
        setResponse(result);
        setIsLoading(false);
        return result;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMessage);
        setIsLoading(false);
        throw err;
      }
    },
    [isAuthenticated]
  );

  // Clear response
  const clearResponse = useCallback(() => {
    setResponse('');
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Refresh usage stats
  const refreshUsage = useCallback(async () => {
    const stats = await usageTracker.getCurrentUsage();
    if (stats) {
      setUsageStats(stats);
    }
  }, []);

  // Set provider
  const setProvider = useCallback((provider: 'openai' | 'anthropic' | 'google') => {
    portkeySecureClient.setProvider(provider);
  }, []);

  return {
    isLoading,
    error,
    response,
    usageStats,
    hasQuota: usageStats ? usageStats.remaining > 0 : true,
    streamChat,
    chat,
    clearResponse,
    clearError,
    refreshUsage,
    setProvider,
  };
}

