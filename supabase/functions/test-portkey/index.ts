import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('=== TESTING PORTKEY CONNECTION ===');

    // Check environment variables
    const portkeyApiKey = Deno.env.get('PORTKEY_API_KEY');
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');

    console.log('PORTKEY_API_KEY exists:', !!portkeyApiKey);
    console.log('OPENAI_API_KEY exists:', !!openaiApiKey);

    if (!portkeyApiKey) {
      return new Response(
        JSON.stringify({ 
          error: 'PORTKEY_API_KEY not found in environment',
          hint: 'Add it in Project Settings → Edge Functions → Secrets'
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (!openaiApiKey) {
      return new Response(
        JSON.stringify({ 
          error: 'OPENAI_API_KEY not found in environment',
          hint: 'Add it in Project Settings → Edge Functions → Secrets'
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Test Portkey API connection by creating a test virtual key
    console.log('Testing Portkey API...');
    const testExpiry = new Date();
    testExpiry.setHours(testExpiry.getHours() + 1);

    const portkeyResponse = await fetch('https://api.portkey.ai/v1/virtual-keys', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-portkey-api-key': portkeyApiKey,
      },
      body: JSON.stringify({
        name: `test-${Date.now()}`,
        key: openaiApiKey,
        provider: 'openai',
        usage_limits: {
          max_requests: 10,
          budget_limit: 1.0,
        },
        expires_at: testExpiry.toISOString(),
      }),
    });

    console.log('Portkey API Status:', portkeyResponse.status);

    if (!portkeyResponse.ok) {
      const errorText = await portkeyResponse.text();
      console.error('Portkey API Error:', errorText);
      
      return new Response(
        JSON.stringify({
          error: 'Portkey API call failed',
          status: portkeyResponse.status,
          statusText: portkeyResponse.statusText,
          details: errorText,
          hints: [
            'Check if PORTKEY_API_KEY is valid (get from https://portkey.ai/dashboard)',
            'Check if OPENAI_API_KEY is valid (get from https://platform.openai.com/api-keys)',
            'Ensure keys start with "sk-"',
            'Verify Portkey account is active and has proper permissions'
          ]
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const virtualKeyData = await portkeyResponse.json();
    console.log('✅ Portkey API Success! Virtual key created:', virtualKeyData.id);

    return new Response(
      JSON.stringify({
        success: true,
        message: '✅ Portkey connection working!',
        virtualKeyId: virtualKeyData.id,
        virtualKey: virtualKeyData.key?.substring(0, 20) + '...',
        environmentCheck: {
          portkeyApiKey: '✅ Found',
          openaiApiKey: '✅ Found',
        },
        portkeyApiCheck: {
          status: portkeyResponse.status,
          message: '✅ Successfully created test virtual key'
        },
        nextSteps: [
          'Your Portkey configuration is working correctly',
          'The get-temp-key function should now work',
          'Try the global trigger again'
        ]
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
        error: 'Unexpected error in test',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

