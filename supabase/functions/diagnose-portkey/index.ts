import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  console.log('=== PORTKEY DIAGNOSTIC TOOL ===');
  
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const portkeyApiKey = Deno.env.get('PORTKEY_API_KEY');
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');

    console.log('1️⃣ Environment Check:');
    console.log('   PORTKEY_API_KEY exists:', !!portkeyApiKey);
    console.log('   PORTKEY_API_KEY length:', portkeyApiKey?.length || 0);
    console.log('   PORTKEY_API_KEY starts with:', portkeyApiKey?.substring(0, 7) || 'N/A');
    console.log('   OPENAI_API_KEY exists:', !!openaiApiKey);

    if (!portkeyApiKey || !openaiApiKey) {
      return new Response(
        JSON.stringify({ 
          error: 'Missing API keys',
          portkey: !!portkeyApiKey,
          openai: !!openaiApiKey
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Test 1: Create a virtual key
    console.log('\n2️⃣ Creating test virtual key...');
    const createResponse = await fetch('https://api.portkey.ai/v1/virtual-keys', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-portkey-api-key': portkeyApiKey,
      },
      body: JSON.stringify({
        name: `diagnostic-test-${Date.now()}`,
        key: openaiApiKey,
        provider: 'openai',
      }),
    });

    console.log('   Create VK status:', createResponse.status);
    const createData = await createResponse.json();
    console.log('   Create VK response keys:', Object.keys(createData));
    console.log('   Create VK response:', JSON.stringify(createData, null, 2));

    if (!createResponse.ok) {
      return new Response(
        JSON.stringify({
          error: 'Failed to create virtual key',
          status: createResponse.status,
          response: createData,
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const virtualKeySlug = createData.slug || createData.id;
    console.log('   Virtual key slug:', virtualKeySlug);

    // Test 2: Use the virtual key to make an API call
    console.log('\n3️⃣ Testing virtual key with API call...');
    const testResponse = await fetch('https://api.portkey.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-portkey-api-key': virtualKeySlug, // Try using slug as API key
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: 'Say "test successful"' }],
        max_tokens: 10,
      }),
    });

    console.log('   API call status:', testResponse.status);
    const testData = await testResponse.text();
    console.log('   API call response:', testData.substring(0, 500));

    // Test 3: Try with master key + virtual key header
    console.log('\n4️⃣ Testing with master key + virtual key header...');
    const test2Response = await fetch('https://api.portkey.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-portkey-api-key': portkeyApiKey, // Master key
        'x-portkey-virtual-key': virtualKeySlug, // Virtual key slug
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: 'Say "test successful"' }],
        max_tokens: 10,
      }),
    });

    console.log('   API call status:', test2Response.status);
    const test2Data = await test2Response.text();
    console.log('   API call response:', test2Data.substring(0, 500));

    return new Response(
      JSON.stringify({
        success: true,
        tests: {
          virtualKeyCreation: {
            status: createResponse.status,
            slug: virtualKeySlug,
            hasSlug: !!createData.slug,
            hasId: !!createData.id,
          },
          apiCallWithSlugOnly: {
            status: testResponse.status,
            worked: testResponse.ok,
          },
          apiCallWithMasterAndVK: {
            status: test2Response.status,
            worked: test2Response.ok,
          },
        },
        recommendation: test2Response.ok 
          ? 'Use master key + virtual key header'
          : testResponse.ok
          ? 'Use virtual key slug as API key'
          : 'Check Portkey configuration',
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Diagnostic error:', error);
    return new Response(
      JSON.stringify({
        error: 'Diagnostic failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});





