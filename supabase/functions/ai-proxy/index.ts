// @ts-ignore - Deno runtime types
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// @ts-ignore - Deno runtime types
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ProxyRequest {
  messages: Array<{ role: string; content: string }>;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

// Deno global type declaration for TypeScript linter
declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
};

// Plan-based configuration: Free (was Trial), Starter, Plus, Pro
const PLAN_CONFIG = {
  Free: {
    maxTokens: 1000,
    provider: 'groq',
    model: 'openai/gpt-oss-120b',
    maxRequestsPerMinute: 3,
  },
  Starter: {
    maxTokens: 1000,
    provider: 'openai',
    model: 'gpt-4o-mini',
    maxRequestsPerMinute: 5,
  },
  Plus: {
    maxTokens: 2000,
    provider: 'openai',
    model: 'gpt-4o-mini',
    maxRequestsPerMinute: 5,
  },
  Pro: {
    maxTokens: 2000,
    provider: 'openai',
    model: 'gpt-4o',
    maxRequestsPerMinute: 10,
  },
};

// Normalize plan name from database - maps "Trial" to "Free"
function normalizePlanName(planFromDb: string | null | undefined): keyof typeof PLAN_CONFIG {
  if (!planFromDb) return 'Free';
  
  const normalized = planFromDb.toLowerCase();
  
  // Map old "trial" to "free"
  if (normalized === 'trial') return 'Free';
  if (normalized === 'free') return 'Free';
  if (normalized === 'starter') return 'Starter';
  if (normalized === 'plus') return 'Plus';
  if (normalized === 'pro') return 'Pro';
  
  // Default to Free for unknown plans
  return 'Free';
}

const MAX_VK_ERRORS = 3; // Auto-disable VK after 3 consecutive errors

serve(async (req: Request) => {
  console.log('=== AI-PROXY v3 (Free/Starter/Plus/Pro Plans) ===');
  
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // 1. CHECK KILL SWITCH
    const { data: killSwitch } = await supabaseClient
      .from('system_settings')
      .select('value')
      .eq('key', 'ai_enabled')
      .single();

    if (killSwitch && !killSwitch.value?.enabled) {
      console.log('🛑 AI kill switch activated');
      return new Response(
        JSON.stringify({ 
          error: "We're doing maintenance. Please try again later.",
          code: 'MAINTENANCE_MODE'
        }),
        {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // 2. AUTHENTICATE USER (REQUIRED)
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const jwt = authHeader.replace('Bearer ', '');
    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser(jwt);

    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('✅ User authenticated:', user.id, user.email);

    // 3. CHECK RATE LIMIT (3 requests per 10 seconds)
    const { data: rateLimitOk } = await supabaseClient.rpc('check_rate_limit', {
      p_user_id: user.id,
      p_max_requests: 3,
      p_window_seconds: 10,
    });

    if (!rateLimitOk) {
      console.log('⚠️ Rate limit exceeded for user:', user.id);
      return new Response(
        JSON.stringify({ 
          error: 'Too many requests. Please wait a few seconds and try again.',
          code: 'RATE_LIMIT_EXCEEDED'
        }),
        {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // 4. GET USER'S PLAN (normalize Trial → Free)
    const { data: subscription } = await supabaseClient
      .from('subscriptions')
      .select('plan_name')
      .eq('user_id', user.id)
      .single();

    const planName = normalizePlanName(subscription?.plan_name);
    const planConfig = PLAN_CONFIG[planName];
    
    console.log('📋 User plan:', planName, '| Provider:', planConfig.provider);

    // 5. CHECK USAGE QUOTA
    const { data: usage } = await supabaseClient
      .from('prompt_usage')
      .select('used')
      .eq('user_id', user.id)
      .eq('cycle_start', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString())
      .single();

    const { data: plan } = await supabaseClient
      .from('plans')
      .select('prompt_limit')
      .eq('name', planName)
      .single();

    const usedPrompts = usage?.used || 0;
    const promptLimit = plan?.prompt_limit || 50;

    if (usedPrompts >= promptLimit) {
      console.log('⚠️ Quota exceeded:', usedPrompts, '/', promptLimit);
      return new Response(
        JSON.stringify({ 
          error: `You've used all ${promptLimit} prompts for this month. Upgrade your plan to continue.`,
          code: 'QUOTA_EXCEEDED',
          details: { used: usedPrompts, limit: promptLimit }
        }),
        {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('📊 Usage:', usedPrompts, '/', promptLimit, `(${promptLimit - usedPrompts} remaining)`);

    // Send quota warning notification if approaching limit
    const percentUsed = (usedPrompts / promptLimit) * 100;
    if (percentUsed >= 75 && percentUsed < 100) {
      // Create notification asynchronously (don't block request)
      supabaseClient
        .from('notifications')
        .insert({
          user_id: user.id,
          title: percentUsed >= 90 ? 'Almost out of prompts!' : 'Quota reminder',
          description: percentUsed >= 90
            ? `You've used ${usedPrompts} of ${promptLimit} prompts this month. Only ${promptLimit - usedPrompts} left!`
            : `You've used ${usedPrompts} of ${promptLimit} prompts this month. ${promptLimit - usedPrompts} remaining.`,
          priority: percentUsed >= 90 ? 'high' : 'medium',
          category: 'quota',
          action_url: '#',
          action_label: 'Upgrade Plan',
          metadata: {
            used: usedPrompts,
            limit: promptLimit,
            remaining: promptLimit - usedPrompts,
          },
        })
        .then(() => {
          console.log('✅ Quota warning notification sent');
        })
        .catch((err: unknown) => {
          console.error('Failed to send quota notification:', err);
        });
    }

    // 6. PARSE REQUEST
    const body: ProxyRequest = await req.json();
    const { messages, temperature = 0.7, stream = false } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid messages format' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // 7. ENFORCE TOKEN LIMITS BASED ON PLAN
    const maxTokens = Math.min(body.maxTokens || planConfig.maxTokens, planConfig.maxTokens);
    console.log('🔢 Max tokens for this request:', maxTokens, '(plan limit:', planConfig.maxTokens + ')');

    // 8. GET OR CREATE VIRTUAL KEY
    const portkeyApiKey = Deno.env.get('PORTKEY_API_KEY');
    if (!portkeyApiKey) {
      console.error('PORTKEY_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Look for existing valid VK
    const { data: existingKey } = await supabaseClient
      .from('virtual_keys')
      .select('*')
      .eq('user_id', user.id)
      .eq('provider', planConfig.provider)
      .eq('is_active', true)
      .gt('expires_at', new Date().toISOString())
      .lt('error_count', MAX_VK_ERRORS) // Don't reuse keys with too many errors
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    let virtualKeySlug: string;
    let vkId: string;

    if (existingKey && existingKey.virtual_key) {
      console.log('♻️ Reusing existing virtual key');
      virtualKeySlug = existingKey.virtual_key;
      vkId = existingKey.id;
      
      // Update last_used_at
      await supabaseClient
        .from('virtual_keys')
        .update({ last_used_at: new Date().toISOString() })
        .eq('id', vkId);
    } else {
      // Create new virtual key
      console.log('🔑 Creating new virtual key for provider:', planConfig.provider);
      
      const providerApiKey = planConfig.provider === 'groq' 
        ? Deno.env.get('GROQ_API_KEY')
        : Deno.env.get('OPENAI_API_KEY');

      if (!providerApiKey) {
        console.error(`${planConfig.provider.toUpperCase()}_API_KEY not configured`);
        return new Response(
          JSON.stringify({ error: 'Server configuration error' }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      
      const createResponse = await fetch('https://api.portkey.ai/v1/virtual-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-portkey-api-key': portkeyApiKey,
        },
        body: JSON.stringify({
          name: `${planName}-${user.id.slice(0, 8)}-${Date.now()}`,
          key: providerApiKey,
          provider: planConfig.provider,
        }),
      });

      if (!createResponse.ok) {
        const errorText = await createResponse.text();
        console.error('Failed to create virtual key:', errorText);
        return new Response(
          JSON.stringify({ error: 'Failed to create virtual key' }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const vkData = await createResponse.json();
      virtualKeySlug = vkData.slug || vkData.id || vkData.key || vkData.virtual_key;
      
      if (!virtualKeySlug) {
        console.error('❌ No virtual key identifier found in Portkey response');
        return new Response(
          JSON.stringify({ error: 'Invalid virtual key format from Portkey' }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      
      console.log('🔑 Virtual key created:', virtualKeySlug.substring(0, 20) + '...');
      
      // Store VK with safety limits
      const { data: newVk } = await supabaseClient.from('virtual_keys').insert({
        user_id: user.id,
        portkey_key_id: vkData.id,
        virtual_key: virtualKeySlug,
        provider: planConfig.provider,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 60 min TTL
        is_active: true,
        max_tokens_per_request: planConfig.maxTokens,
        max_requests_per_minute: planConfig.maxRequestsPerMinute,
        error_count: 0,
        last_used_at: new Date().toISOString(),
      }).select('id').single();
      
      vkId = newVk?.id;
      console.log('✅ Virtual key stored with safety limits');
    }

    // 9. MAKE REQUEST TO PORTKEY
    console.log('🚀 Making Portkey request');
    console.log('   Provider:', planConfig.provider);
    console.log('   Model:', planConfig.model);
    console.log('   Max tokens:', maxTokens);
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-portkey-api-key': portkeyApiKey,
    };
    
    if (virtualKeySlug && virtualKeySlug.length > 5) {
      headers['x-portkey-virtual-key'] = virtualKeySlug;
    }
    
    const portkeyResponse = await fetch('https://api.portkey.ai/v1/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: planConfig.model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream,
      }),
    });

    if (!portkeyResponse.ok) {
      const errorText = await portkeyResponse.text();
      console.error('Portkey API error:', portkeyResponse.status, errorText);
      
      // 10. TRACK VK ERRORS - Auto-disable after MAX_VK_ERRORS
      if (vkId && (portkeyResponse.status === 401 || portkeyResponse.status >= 500)) {
        const { data: vk } = await supabaseClient
          .from('virtual_keys')
          .select('error_count')
          .eq('id', vkId)
          .single();
        
        const newErrorCount = (vk?.error_count || 0) + 1;
        
        await supabaseClient
          .from('virtual_keys')
          .update({
            error_count: newErrorCount,
            last_error_at: new Date().toISOString(),
            is_active: newErrorCount < MAX_VK_ERRORS, // Auto-disable after 3 errors
          })
          .eq('id', vkId);
        
        if (newErrorCount >= MAX_VK_ERRORS) {
          console.log('🚫 VK auto-disabled after', newErrorCount, 'errors');
        }
      }
      
      return new Response(
        JSON.stringify({ 
          error: portkeyResponse.status === 401 
            ? 'AI temporarily down. Please try again in a few minutes.'
            : 'AI request failed. Please try again.',
          code: 'AI_ERROR',
          details: errorText,
          status: portkeyResponse.status
        }),
        {
          status: portkeyResponse.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // 11. RESET ERROR COUNT ON SUCCESS
    if (vkId) {
      await supabaseClient
        .from('virtual_keys')
        .update({ error_count: 0 })
        .eq('id', vkId);
    }

    // 12. HANDLE STREAMING
    if (stream) {
      return new Response(portkeyResponse.body, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    // 13. HANDLE NON-STREAMING
    const data = await portkeyResponse.json();
    
    // 14. UPDATE USAGE
    const tokensUsed = data.usage?.total_tokens || 0;
    
    // Increment prompt usage
    await supabaseClient.rpc('increment_usage', {
      p_user_id: user.id,
      p_tokens: tokensUsed,
    });

    // Log usage for analytics
    await supabaseClient.from('usage_logs').insert({
      user_id: user.id,
      virtual_key: virtualKeySlug,
      tokens_used: tokensUsed,
      model: planConfig.model,
      provider: planConfig.provider,
      metadata: {
        plan: planName,
        max_tokens: maxTokens,
      },
    });

    console.log('✅ Request successful');
    console.log('   Tokens used:', tokensUsed);
    console.log('   New usage:', usedPrompts + 1, '/', promptLimit);

    return new Response(
      JSON.stringify(data),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Proxy error:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
