/**
 * Secure Portkey Client
 * 
 * Handles secure API requests to Portkey via temporary virtual keys
 * obtained from Supabase Edge Functions. Never exposes real API keys to client.
 */

import { StorageManager } from '../storage';
import { supabase } from '../supabase';

export interface VirtualKeyResponse {
  success: boolean;
  virtualKey?: string;
  provider?: string;
  expiresAt?: string;
  expiresIn?: number;
  configId?: string; // Portkey Config ID (v14)
  providerKey?: string; // Fallback: provider's API key
  quota?: {
    planName: string;
    currentUsage: number;
    promptLimit: number;
    remaining: number;
  };
  error?: string;
}

export interface UsageUpdateResponse {
  success: boolean;
  usage?: {
    current: number;
    limit: number;
    remaining: number;
    planName: string;
  };
  message?: string;
  error?: string;
}

export interface StreamOptions {
  model?: string;
  messages: Array<{ role: string; content: string }>;
  temperature?: number;
  maxTokens?: number;
  onChunk?: (chunk: string) => void;
  onComplete?: (fullText: string) => void;
  onError?: (error: Error) => void;
}

export interface PortkeyMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface PortkeyStreamResponse {
  choices?: Array<{
    delta?: {
      content?: string;
    };
    finish_reason?: string;
  }>;
}

/**
 * Secure Portkey Service
 * All API keys are managed server-side, client only receives temporary virtual keys
 */
export class PortkeySecureClient {
  private virtualKey: string | null = null;
  private virtualKeyExpiry: number | null = null;
  private provider: string = 'openai';
  private configId: string | null = null; // Portkey Config ID
  private providerKey: string | null = null; // Fallback provider key

  /**
   * Get or refresh virtual key from Supabase Edge Function
   */
  async getVirtualKey(forceRefresh = false): Promise<VirtualKeyResponse> {
    try {
      // Check if we have a valid cached key
      if (!forceRefresh && this.virtualKey && this.virtualKeyExpiry) {
        const now = Date.now();
        const timeUntilExpiry = this.virtualKeyExpiry - now;
        
        // If key expires in more than 5 minutes, reuse it
        if (timeUntilExpiry > 5 * 60 * 1000) {
          console.log('♻️ Reusing cached virtual key');
          return {
            success: true,
            virtualKey: this.virtualKey,
            provider: this.provider,
            expiresAt: new Date(this.virtualKeyExpiry).toISOString(),
          };
        }
      }

      console.log('🔑 Requesting new virtual key from Edge Function...');

      // Get current session
      const session = await StorageManager.getAuthSession();
      if (!session || !session.accessToken) {
        throw new Error('Not authenticated - please sign in');
      }

      // Call Edge Function to get virtual key
      const { data, error } = await supabase.functions.invoke('get-temp-key', {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: {
          provider: this.provider,
          expiresInHours: 1,
        },
      });

      if (error) {
        console.error('❌ Failed to get virtual key:', error);
        throw new Error(error.message || 'Failed to get virtual key');
      }

      if (!data.success || !data.virtualKey) {
        throw new Error(data.error || 'No virtual key returned');
      }

      // Cache the virtual key and additional data
      this.virtualKey = data.virtualKey;
      this.provider = data.provider || 'openai';
      this.virtualKeyExpiry = new Date(data.expiresAt).getTime();
      this.configId = data.configId || null; // Store config ID if provided
      this.providerKey = data.providerKey || null; // Store provider key if in fallback mode

      console.log('✅ Virtual key obtained:', {
        provider: this.provider,
        expiresAt: data.expiresAt,
        hasConfigId: !!this.configId,
        hasProviderKey: !!this.providerKey,
        quota: data.quota,
      });

      return {
        success: true,
        virtualKey: data.virtualKey,
        provider: data.provider,
        expiresAt: data.expiresAt,
        expiresIn: data.expiresIn,
        configId: data.configId,
        providerKey: data.providerKey,
        quota: data.quota,
      };
    } catch (error) {
      console.error('❌ Error getting virtual key:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Report usage to Supabase after API call completes
   */
  async reportUsage(tokensUsed: number, model: string, metadata?: Record<string, unknown>): Promise<UsageUpdateResponse> {
    try {
      console.log('📊 Reporting usage to Edge Function...', { tokensUsed, model });

      // Get current session
      const session = await StorageManager.getAuthSession();
      if (!session || !session.accessToken) {
        throw new Error('Not authenticated');
      }

      // Call Edge Function to report usage
      const { data, error } = await supabase.functions.invoke('report-usage', {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: {
          virtualKey: this.virtualKey,
          tokensUsed,
          model,
          provider: this.provider,
          timestamp: new Date().toISOString(),
          metadata,
        },
      });

      if (error) {
        console.error('❌ Failed to report usage:', error);
        throw new Error(error.message || 'Failed to report usage');
      }

      console.log('✅ Usage reported:', data.usage);

      return {
        success: true,
        usage: data.usage,
        message: data.message,
      };
    } catch (error) {
      console.error('❌ Error reporting usage:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Make a streaming request to Portkey API
   */
  async streamChatCompletion(options: StreamOptions): Promise<void> {
    try {
      // Get virtual key
      const vkResponse = await this.getVirtualKey();
      if (!vkResponse.success || !vkResponse.virtualKey) {
        throw new Error(vkResponse.error || 'Failed to get virtual key');
      }

      const virtualKey = vkResponse.virtualKey;
      const model = options.model || 'gpt-4o-mini';

      console.log('🚀 Starting streaming request to Portkey...', { model });

      // Build headers based on available auth method
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'x-portkey-api-key': virtualKey, // Portkey API key
      };

      // Add config if available (v14 - Config-based routing)
      if (this.configId) {
        // Portkey expects config as a JSON string with virtual_key reference
        const configJson = JSON.stringify({
          virtual_key: this.configId
        });
        headers['x-portkey-config'] = configJson;
        console.log('🔧 Using Portkey Config ID:', this.configId.substring(0, 20) + '...');
      } 
      // Fallback: Use provider key directly via Authorization header
      else if (this.providerKey) {
        headers['Authorization'] = `Bearer ${this.providerKey}`; // Provider's API key
        console.log('⚠️ Fallback mode: Using provider key directly');
      }
      // Last resort: Just provider name (likely to fail)
      else {
        headers['x-portkey-provider'] = this.provider;
        console.log('⚠️ No config/provider key - using provider name only');
      }

      // Make streaming request to Portkey
      const response = await fetch('https://api.portkey.ai/v1/chat/completions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          messages: options.messages,
          temperature: options.temperature || 0.7,
          max_tokens: options.maxTokens || 2000,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Portkey API error: ${response.status} ${errorText}`);
      }

      if (!response.body) {
        throw new Error('No response body received');
      }

      // Process streaming response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let buffer = '';
      let totalTokens = 0;

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          console.log('✅ Stream complete');
          break;
        }

        // Decode chunk
        buffer += decoder.decode(value, { stream: true });

        // Process SSE events
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          const trimmed = line.trim();
          
          if (trimmed === '' || trimmed === 'data: [DONE]') {
            continue;
          }

          if (trimmed.startsWith('data: ')) {
            try {
              const jsonStr = trimmed.slice(6); // Remove 'data: ' prefix
              const parsed: PortkeyStreamResponse = JSON.parse(jsonStr);

              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullText += content;
                totalTokens++;
                
                // Call chunk callback
                if (options.onChunk) {
                  options.onChunk(content);
                }
              }

              // Check for finish
              const finishReason = parsed.choices?.[0]?.finish_reason;
              if (finishReason) {
                console.log('🏁 Stream finished:', finishReason);
              }
            } catch (parseError) {
              console.warn('⚠️ Failed to parse SSE line:', trimmed, parseError);
            }
          }
        }
      }

      // Report usage
      await this.reportUsage(totalTokens, model, {
        messageCount: options.messages.length,
        temperature: options.temperature,
        maxTokens: options.maxTokens,
      });

      // Call complete callback
      if (options.onComplete) {
        options.onComplete(fullText);
      }
    } catch (error) {
      console.error('❌ Streaming error:', error);
      
      if (options.onError) {
        options.onError(error instanceof Error ? error : new Error('Unknown streaming error'));
      }
      
      throw error;
    }
  }

  /**
   * Make a non-streaming request to Portkey API
   */
  async chatCompletion(
    messages: PortkeyMessage[],
    model = 'gpt-4o-mini',
    temperature = 0.7
  ): Promise<string> {
    try {
      // Get virtual key
      const vkResponse = await this.getVirtualKey();
      if (!vkResponse.success || !vkResponse.virtualKey) {
        throw new Error(vkResponse.error || 'Failed to get virtual key');
      }

      const virtualKey = vkResponse.virtualKey;

      console.log('🚀 Making non-streaming request to Portkey...', { model });

      // Build headers based on available auth method
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'x-portkey-api-key': virtualKey, // Portkey API key
      };

      // Add config if available (v14 - Config-based routing)
      if (this.configId) {
        // Portkey expects config as a JSON string with virtual_key reference
        const configJson = JSON.stringify({
          virtual_key: this.configId
        });
        headers['x-portkey-config'] = configJson;
        console.log('🔧 Using Portkey Config ID:', this.configId.substring(0, 20) + '...');
      } 
      // Fallback: Use provider key directly via Authorization header
      else if (this.providerKey) {
        headers['Authorization'] = `Bearer ${this.providerKey}`; // Provider's API key
        console.log('⚠️ Fallback mode: Using provider key directly');
      }
      // Last resort: Just provider name (likely to fail)
      else {
        headers['x-portkey-provider'] = this.provider;
        console.log('⚠️ No config/provider key - using provider name only');
      }

      // Make request to Portkey
      const response = await fetch('https://api.portkey.ai/v1/chat/completions', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          messages,
          temperature,
          stream: false,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Portkey API error: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '';
      const tokensUsed = data.usage?.total_tokens || 0;

      // Report usage
      await this.reportUsage(tokensUsed, model, {
        messageCount: messages.length,
        temperature,
      });

      console.log('✅ Request complete');

      return content;
    } catch (error) {
      console.error('❌ Request error:', error);
      throw error;
    }
  }

  /**
   * Set the AI provider
   */
  setProvider(provider: 'openai' | 'anthropic' | 'google'): void {
    this.provider = provider;
    // Clear cached key to force refresh with new provider
    this.virtualKey = null;
    this.virtualKeyExpiry = null;
  }

  /**
   * Clear cached virtual key
   */
  clearCache(): void {
    this.virtualKey = null;
    this.virtualKeyExpiry = null;
    console.log('🧹 Virtual key cache cleared');
  }
}

// Export singleton instance
export const portkeySecureClient = new PortkeySecureClient();

