import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PortkeyVirtualKeyResponse {
  id: string;
  slug: string; // The virtual key identifier returned by Portkey
  object: string;
  key?: string; // Optional, might not be returned
  name?: string;
  created_at?: string;
  expires_at?: string;
}

interface VirtualKeyRequest {
  provider?: 'openai' | 'anthropic' | 'google';
  expiresInHours?: number;
}

serve(async (req) => {
  console.log('=== GET-TEMP-KEY v18 (Fully Secure - Virtual Key IS API Key) ===');
  
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client with service role for admin operations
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

    // Get JWT from authorization header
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

    // Verify JWT and get user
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

    // Parse request body (optional parameters)
    let requestBody: VirtualKeyRequest = {};
    if (req.method === 'POST') {
      try {
        requestBody = await req.json();
      } catch {
        // Body is optional, use defaults
      }
    }

    const provider = requestBody.provider || 'openai';
    const expiresInHours = requestBody.expiresInHours || 1; // Default 1 hour

    // Step 1: Check user's subscription and quota
    const { data: subscription, error: subError } = await supabaseClient
      .from('subscriptions')
      .select('plan_name, expires_at')
      .eq('user_id', user.id)
      .single();

    if (subError && subError.code !== 'PGRST116') {
      console.error('Subscription query error:', subError);
      return new Response(
        JSON.stringify({ error: 'Failed to check subscription' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Default to Trial plan if no subscription found
    const planName = subscription?.plan_name || 'Trial';

    // Check if subscription is expired
    if (subscription?.expires_at) {
      const expiresAt = new Date(subscription.expires_at);
      if (expiresAt < new Date()) {
        return new Response(
          JSON.stringify({ error: 'Subscription expired', planName }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
    }

    // Get plan limits
    const { data: plan, error: planError } = await supabaseClient
      .from('plans')
      .select('prompt_limit')
      .eq('name', planName)
      .single();

    if (planError) {
      console.error('Plan query error:', planError);
      return new Response(
        JSON.stringify({ error: 'Failed to get plan details' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const promptLimit = plan?.prompt_limit || 50;

    // Get current usage for this billing cycle
    const { data: usage, error: usageError } = await supabaseClient
      .from('prompt_usage')
      .select('used')
      .eq('user_id', user.id)
      .gte('cycle_start', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString())
      .order('cycle_start', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (usageError) {
      console.error('Usage query error:', usageError);
    }

    const currentUsage = usage?.used || 0;
    const remaining = promptLimit - currentUsage;

    console.log(`📊 Usage: ${currentUsage}/${promptLimit} (${remaining} remaining)`);

    // Step 2: Check if user has exceeded quota
    if (currentUsage >= promptLimit) {
      return new Response(
        JSON.stringify({
          error: 'Quota exceeded',
          planName,
          currentUsage,
          promptLimit,
          remaining: 0,
        }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Step 3: Create Portkey Virtual Key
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

    // Get provider API key based on provider
    const providerKeyMap: Record<string, string> = {
      openai: 'OPENAI_API_KEY',
      anthropic: 'ANTHROPIC_API_KEY',
      google: 'GOOGLE_API_KEY',
    };

    const providerKeyEnv = providerKeyMap[provider] || 'OPENAI_API_KEY';
    const providerApiKey = Deno.env.get(providerKeyEnv);

    if (!providerApiKey) {
      console.error(`${providerKeyEnv} not configured`);
      return new Response(
        JSON.stringify({ error: `${provider} API key not configured` }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Calculate expiry timestamp
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + expiresInHours);

    console.log('🔑 Creating Portkey virtual key (v18 - Fully Secure)');
    console.log('Provider:', provider);
    console.log('⚠️ SECURITY: Master Portkey API key stays server-side ONLY!');
    
    // Check if user already has a valid virtual key (cache/reuse)
    const { data: existingKey, error: keyQueryError } = await supabaseClient
      .from('virtual_keys')
      .select('*')
      .eq('user_id', user.id)
      .eq('provider', provider)
      .eq('is_active', true)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    let virtualKeySlug: string;
    let portkeyKeyId: string;

    if (existingKey && existingKey.virtual_key) {
      // Reuse existing virtual key
      console.log('♻️ Reusing existing virtual key');
      virtualKeySlug = existingKey.virtual_key;
      portkeyKeyId = existingKey.portkey_key_id;
    } else {
      // Create new virtual key in Portkey
      console.log('🔑 Creating new virtual key in Portkey');
      
      const createKeyResponse = await fetch('https://api.portkey.ai/v1/virtual-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-portkey-api-key': portkeyApiKey,
        },
        body: JSON.stringify({
          name: `user-${user.id.slice(0, 8)}-${Date.now()}`,
          key: providerApiKey, // Wrap the provider's API key
          provider: provider,
        }),
      });

      console.log('Portkey create status:', createKeyResponse.status);

      if (!createKeyResponse.ok) {
        const errorText = await createKeyResponse.text();
        console.error('❌ Failed to create virtual key:', errorText);
        return new Response(
          JSON.stringify({ error: 'Failed to create virtual key', details: errorText }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const vkData = await createKeyResponse.json();
      console.log('✅ Virtual key created, ID:', vkData.id);
      console.log('📦 Full Portkey response:', JSON.stringify(vkData, null, 2));
      console.log('📦 Response keys:', Object.keys(vkData));
      console.log('🔑 vkData.slug exists?', !!vkData.slug);
      console.log('🔑 vkData.id exists?', !!vkData.id);
      console.log('🔑 vkData.key exists?', !!vkData.key);
      
      // CRITICAL: Portkey returns the slug as the virtual key identifier
      // This slug is what the client uses as their API key
      virtualKeySlug = vkData.slug || vkData.id; // Fallback to ID if no slug
      portkeyKeyId = vkData.id;
      
      console.log('🔑 Using virtualKeySlug:', virtualKeySlug?.substring(0, 20) + '...');
      console.log('🔑 virtualKeySlug length:', virtualKeySlug?.length);
      
      // Validation: Ensure we got a valid slug
      if (!virtualKeySlug || virtualKeySlug.length < 10) {
        console.error('❌ Invalid virtual key slug received:', virtualKeySlug);
        console.error('❌ Full Portkey response:', JSON.stringify(vkData, null, 2));
        throw new Error('Invalid virtual key format from Portkey');
      }

      // Store in database for caching/reuse
      const { error: insertError } = await supabaseClient
        .from('virtual_keys')
        .insert({
          user_id: user.id,
          portkey_key_id: portkeyKeyId,
          virtual_key: virtualKeySlug,
          provider: provider,
          created_at: new Date().toISOString(),
          expires_at: expiresAt.toISOString(),
          usage_limit: remaining,
          is_active: true,
        });

      if (insertError) {
        console.error('Failed to store virtual key:', insertError);
        // Don't fail - key is still usable
      } else {
        console.log('✅ Virtual key stored in database');
      }
    }
    
    // Return ONLY the virtual key slug
    // The virtual key slug IS the API key for the client!
    // NEVER send portkeyApiKey or provider API key to client!
    const responsePayload = {
        success: true,
        virtualKey: virtualKeySlug,       // Virtual key slug (this IS the client's API key)
        provider: provider,
        expiresAt: expiresAt.toISOString(),
        expiresIn: expiresInHours * 3600,
        quota: {
          planName,
          currentUsage,
          promptLimit,
          remaining,
        },
    };
    
    console.log('📤 Sending to client - virtualKey length:', virtualKeySlug?.length);
    console.log('📤 Sending to client - virtualKey prefix:', virtualKeySlug?.substring(0, 20));
    console.log('📤 Response payload keys:', Object.keys(responsePayload));
    
    return new Response(
      JSON.stringify(responsePayload),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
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

