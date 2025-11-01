// Edge Function: Cleanup Old Notifications (CRON Job)
// POST /functions/v1/cleanup-notifications

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CleanupPayload {
  daysToKeep?: number; // Default: 30 days
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create Supabase client with service role
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Parse request body (optional)
    let payload: CleanupPayload = { daysToKeep: 30 }
    
    try {
      const body = await req.json()
      payload = { ...payload, ...body }
    } catch {
      // No body provided, use defaults
    }

    // Call database cleanup function
    const { data, error } = await supabaseClient.rpc('cleanup_old_notifications', {
      days_to_keep: payload.daysToKeep
    })

    if (error) {
      throw error
    }

    const deletedCount = data || 0

    return new Response(
      JSON.stringify({
        success: true,
        deletedCount,
        daysKept: payload.daysToKeep,
        message: `Cleaned up ${deletedCount} old notification(s)`
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('Error cleaning up notifications:', error)
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Internal server error'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})

