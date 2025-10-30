import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UsageReport {
  virtualKey?: string;
  tokensUsed?: number;
  model?: string;
  provider?: string;
  timestamp?: string;
  metadata?: Record<string, unknown>;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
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

    // Parse request body
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const usageReport: UsageReport = await req.json();
    const { virtualKey, tokensUsed = 0, model, provider, metadata } = usageReport;

    console.log('📊 Usage report received:', {
      userId: user.id,
      tokensUsed,
      model,
      provider,
    });

    // Step 1: Verify virtual key belongs to this user (optional security check)
    if (virtualKey) {
      const { data: vkData, error: vkError } = await supabaseClient
        .from('virtual_keys')
        .select('user_id, is_active')
        .eq('virtual_key', virtualKey)
        .single();

      if (vkError || !vkData) {
        console.warn('Virtual key not found:', virtualKey);
        // Don't fail - key might have been deleted or expired
      } else if (vkData.user_id !== user.id) {
        return new Response(
          JSON.stringify({ error: 'Virtual key does not belong to user' }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
    }

    // Step 2: Increment usage count
    const { error: incrementError } = await supabaseClient.rpc('increment_prompt_usage', {
      p_user_id: user.id,
      p_increment: 1, // Increment by 1 prompt
    });

    if (incrementError) {
      console.error('Failed to increment usage:', incrementError);
      return new Response(
        JSON.stringify({ error: 'Failed to update usage' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('✅ Usage incremented for user:', user.id);

    // Step 3: Get updated usage stats
    const { data: usage } = await supabaseClient
      .from('prompt_usage')
      .select('used')
      .eq('user_id', user.id)
      .gte('cycle_start', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString())
      .order('cycle_start', { ascending: false })
      .limit(1)
      .maybeSingle();

    const currentUsage = usage?.used || 0;

    // Step 4: Get plan limit
    const { data: subscription } = await supabaseClient
      .from('subscriptions')
      .select('plan_name')
      .eq('user_id', user.id)
      .maybeSingle();

    const planName = subscription?.plan_name || 'Trial';

    const { data: plan } = await supabaseClient
      .from('plans')
      .select('prompt_limit')
      .eq('name', planName)
      .maybeSingle();

    const promptLimit = plan?.prompt_limit || 50;
    const remaining = Math.max(0, promptLimit - currentUsage);

    console.log(`📊 Updated usage: ${currentUsage}/${promptLimit} (${remaining} remaining)`);

    // Step 5: Store detailed usage log (optional)
    const { error: logError } = await supabaseClient
      .from('usage_logs')
      .insert({
        user_id: user.id,
        virtual_key: virtualKey,
        tokens_used: tokensUsed,
        model: model,
        provider: provider,
        created_at: new Date().toISOString(),
        metadata: metadata,
      });

    if (logError) {
      console.warn('Failed to log usage details:', logError);
      // Don't fail the request
    }

    // Step 6: Broadcast real-time update via Supabase Realtime
    // This is done automatically by Postgres triggers if configured
    // Or we can use the Realtime Broadcast API:
    const channel = supabaseClient.channel(`usage:${user.id}`);
    await channel.send({
      type: 'broadcast',
      event: 'usage_updated',
      payload: {
        userId: user.id,
        currentUsage,
        promptLimit,
        remaining,
        planName,
      },
    });

    // Step 7: Return updated stats
    return new Response(
      JSON.stringify({
        success: true,
        usage: {
          current: currentUsage,
          limit: promptLimit,
          remaining,
          planName,
        },
        message: remaining === 0 ? 'Quota limit reached' : undefined,
      }),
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

