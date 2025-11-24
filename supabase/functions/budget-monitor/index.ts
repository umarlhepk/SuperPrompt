import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Budget thresholds
const DAILY_ALERT_1 = 20; // $20/day
const DAILY_ALERT_2 = 50; // $50/day
const MONTHLY_ALERT = 200; // $200/month

interface UsageData {
  daily_cost: number;
  monthly_cost: number;
  last_check: string;
}

serve(async (req) => {
  console.log('=== BUDGET-MONITOR v1 ===');
  
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', // Service role for admin access
    );

    // 1. GET TODAY'S USAGE
    const today = new Date().toISOString().split('T')[0];
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

    const { data: dailyUsage } = await supabaseClient
      .from('usage_logs')
      .select('tokens_used, provider')
      .gte('created_at', today);

    const { data: monthlyUsage } = await supabaseClient
      .from('usage_logs')
      .select('tokens_used, provider')
      .gte('created_at', monthStart);

    // 2. CALCULATE COSTS
    // Rough estimates (adjust based on actual pricing):
    // OpenAI GPT-4o: $5/1M input, $15/1M output (avg ~$10/1M)
    // OpenAI GPT-4o-mini: $0.15/1M input, $0.60/1M output (avg ~$0.40/1M)
    // Groq: Free tier or very cheap
    
    const calculateCost = (logs: any[]) => {
      let cost = 0;
      for (const log of logs || []) {
        const tokens = log.tokens_used || 0;
        if (log.provider === 'openai') {
          // Assume mix of gpt-4o and gpt-4o-mini
          cost += (tokens / 1_000_000) * 5; // Conservative estimate
        } else if (log.provider === 'groq') {
          cost += (tokens / 1_000_000) * 0.1; // Minimal cost
        }
      }
      return cost;
    };

    const dailyCost = calculateCost(dailyUsage || []);
    const monthlyCost = calculateCost(monthlyUsage || []);

    console.log('💰 Daily cost:', dailyCost.toFixed(2));
    console.log('💰 Monthly cost:', monthlyCost.toFixed(2));

    // 3. CHECK THRESHOLDS & SEND ALERTS
    const alerts: string[] = [];

    if (dailyCost >= DAILY_ALERT_2) {
      alerts.push(`🚨 CRITICAL: Daily spend reached $${dailyCost.toFixed(2)} (threshold: $${DAILY_ALERT_2})`);
    } else if (dailyCost >= DAILY_ALERT_1) {
      alerts.push(`⚠️ WARNING: Daily spend reached $${dailyCost.toFixed(2)} (threshold: $${DAILY_ALERT_1})`);
    }

    if (monthlyCost >= MONTHLY_ALERT) {
      alerts.push(`🚨 CRITICAL: Monthly spend reached $${monthlyCost.toFixed(2)} (threshold: $${MONTHLY_ALERT})`);
    }

    // 4. STORE ALERTS & NOTIFY
    if (alerts.length > 0) {
      console.log('🔔 Sending alerts:', alerts);

      // Store in budget_alerts table
      for (const alert of alerts) {
        await supabaseClient.from('budget_alerts').insert({
          alert_type: alert.includes('CRITICAL') ? 'critical' : 'warning',
          message: alert,
          daily_cost: dailyCost,
          monthly_cost: monthlyCost,
          created_at: new Date().toISOString(),
        });
      }

      // Send notification (implement your preferred method)
      // Options: Email, Slack, Discord, SMS
      // Example: await sendEmail(alerts.join('\n'));
      
      // For now, just log
      console.log('✅ Alerts stored in database');
    } else {
      console.log('✅ All budgets within limits');
    }

    return new Response(
      JSON.stringify({
        status: 'ok',
        daily_cost: dailyCost,
        monthly_cost: monthlyCost,
        alerts,
        thresholds: {
          daily_1: DAILY_ALERT_1,
          daily_2: DAILY_ALERT_2,
          monthly: MONTHLY_ALERT,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Budget monitor error:', error);
    return new Response(
      JSON.stringify({
        error: 'Budget monitoring failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});



