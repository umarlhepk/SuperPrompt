// Edge Function: Broadcast Notification to All Users
// POST /functions/v1/broadcast-notification

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface BroadcastPayload {
  title: string;
  description: string;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
  userIds?: string[]; // If provided, send to specific users. If not, broadcast to all.
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create Supabase client with service role (admin privileges)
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

    // Verify authorization (admin only)
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Missing authorization header')
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token)
    
    if (authError || !user) {
      throw new Error('Unauthorized')
    }

    // Check if user is admin (you can add admin check here)
    // For now, we'll allow any authenticated user with service role key

    // Parse request body
    const payload: BroadcastPayload = await req.json()

    // Validate required fields
    if (!payload.title || !payload.description) {
      throw new Error('Title and description are required')
    }

    let targetUserIds: string[] = []

    if (payload.userIds && payload.userIds.length > 0) {
      // Send to specific users
      targetUserIds = payload.userIds
    } else {
      // Get all users from auth.users
      const { data: users, error: usersError } = await supabaseClient.auth.admin.listUsers()
      
      if (usersError) {
        throw usersError
      }
      
      targetUserIds = users.users.map(u => u.id)
    }

    // Create notifications for all target users
    const notifications = targetUserIds.map(userId => ({
      user_id: userId,
      title: payload.title,
      description: payload.description,
      priority: payload.priority || 'medium',
      category: payload.category || null,
      action_url: payload.actionUrl || null,
      action_label: payload.actionLabel || null,
      metadata: payload.metadata || {}
    }))

    const { data, error } = await supabaseClient
      .from('notifications')
      .insert(notifications)
      .select('id')

    if (error) {
      throw error
    }

    return new Response(
      JSON.stringify({
        success: true,
        notificationCount: data?.length || 0,
        notificationIds: data?.map(n => n.id) || [],
        message: `Notification sent to ${targetUserIds.length} user(s)`
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 201
      }
    )

  } catch (error) {
    console.error('Error broadcasting notification:', error)
    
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

