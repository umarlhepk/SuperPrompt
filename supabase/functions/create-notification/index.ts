// Edge Function: Create Notification
// POST /functions/v1/create-notification

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface NotificationPayload {
  userId: string;
  title: string;
  description: string;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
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

    // Verify authorization
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Missing authorization header')
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token)
    
    if (authError || !user) {
      throw new Error('Unauthorized')
    }

    // Parse request body
    const payload: NotificationPayload = await req.json()

    // Validate required fields
    if (!payload.title || !payload.description) {
      throw new Error('Title and description are required')
    }

    // Use the authenticated user's ID or the specified userId
    const targetUserId = payload.userId || user.id

    // Create notification using database function
    const { data, error } = await supabaseClient.rpc('create_system_notification', {
      p_user_id: targetUserId,
      p_title: payload.title,
      p_description: payload.description,
      p_priority: payload.priority || 'medium',
      p_category: payload.category || null,
      p_action_url: payload.actionUrl || null,
      p_action_label: payload.actionLabel || null,
      p_metadata: payload.metadata || {}
    })

    if (error) {
      throw error
    }

    return new Response(
      JSON.stringify({
        success: true,
        notificationId: data,
        message: 'Notification created successfully'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 201
      }
    )

  } catch (error) {
    console.error('Error creating notification:', error)
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Internal server error'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: error.message === 'Unauthorized' ? 401 : 500
      }
    )
  }
})

