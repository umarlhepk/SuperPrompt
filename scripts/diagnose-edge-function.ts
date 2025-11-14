/**
 * Diagnostic Script: Test Edge Function directly
 * 
 * This script simulates the exact request the global trigger makes to diagnose errors.
 * Run in browser console (not Node.js - needs Chrome extension APIs)
 */

// Paste this in browser console (F12) on any page with extension loaded
(async () => {
  console.log('🔍 === EDGE FUNCTION DIAGNOSTIC ===\n');
  
  try {
    // Step 1: Check authentication
    console.log('Step 1: Checking authentication...');
    const authData = await new Promise<any>((resolve) => {
      chrome.storage.local.get(['supabase-auth-token'], resolve);
    });
    
    const token = authData['supabase-auth-token'];
    if (!token || !token.access_token) {
      console.error('❌ NOT AUTHENTICATED');
      console.log('→ Solution: Open extension popup and sign in');
      return;
    }
    
    console.log('✅ Authenticated as:', token.user?.email || 'Unknown');
    console.log('   User ID:', token.user?.id || 'Unknown');
    console.log('   Token expires:', new Date(token.expires_at * 1000).toLocaleString());
    console.log('');
    
    // Step 2: Get Supabase URL from extension config
    console.log('Step 2: Getting Supabase URL...');
    const response = await fetch(chrome.runtime.getURL('manifest.json'));
    const manifest = await response.json();
    
    // Try to get URL from environment (extension build includes it)
    let supabaseUrl = 'https://vmqxxqvrvrvgjxfvccmv.supabase.co'; // Default fallback
    
    // You can also hardcode your project URL here:
    // supabaseUrl = 'https://YOUR_PROJECT.supabase.co';
    
    console.log('✅ Using Supabase URL:', supabaseUrl);
    console.log('');
    
    // Step 3: Test get-temp-key endpoint
    console.log('Step 3: Testing get-temp-key endpoint...');
    console.log('   Making request...');
    
    const startTime = Date.now();
    const apiResponse = await fetch(
      `${supabaseUrl}/functions/v1/get-temp-key`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          provider: 'openai',
          expiresInHours: 1
        })
      }
    );
    const endTime = Date.now();
    
    console.log('   Response time:', (endTime - startTime) + 'ms');
    console.log('   Status code:', apiResponse.status);
    console.log('   Status text:', apiResponse.statusText);
    console.log('');
    
    // Step 4: Parse response
    console.log('Step 4: Parsing response...');
    let responseData;
    const responseText = await apiResponse.text();
    
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = { raw: responseText };
    }
    
    // Step 5: Analyze result
    console.log('Step 5: Analysis\n');
    
    if (apiResponse.ok) {
      console.log('✅ SUCCESS! Edge Function working correctly\n');
      console.log('Virtual Key:', responseData.virtualKey?.substring(0, 20) + '...');
      console.log('Provider:', responseData.provider);
      console.log('Expires:', responseData.expiresAt);
      console.log('\nQuota:');
      console.log('  Plan:', responseData.quota?.planName);
      console.log('  Used:', responseData.quota?.currentUsage);
      console.log('  Limit:', responseData.quota?.promptLimit);
      console.log('  Remaining:', responseData.quota?.remaining);
      console.log('\n✨ Global trigger should work now!');
      
    } else {
      console.error(`❌ ERROR: ${apiResponse.status} ${apiResponse.statusText}\n`);
      console.error('Response:', responseData);
      console.log('\n🔍 DIAGNOSIS:');
      
      // Analyze specific errors
      if (apiResponse.status === 401) {
        console.log('→ Authentication failed');
        console.log('→ Token may be expired or invalid');
        console.log('→ Solution: Sign out and sign in again');
        
      } else if (apiResponse.status === 403) {
        if (responseData.error?.includes('Subscription expired')) {
          console.log('→ Subscription expired');
          console.log('→ Plan:', responseData.planName);
          console.log('→ Solution: Upgrade or renew subscription');
        } else if (responseData.error?.includes('Quota exceeded')) {
          console.log('→ Quota exceeded');
          console.log('→ Used:', responseData.currentUsage, '/', responseData.promptLimit);
          console.log('→ Solution: Wait for next billing cycle or upgrade');
        } else {
          console.log('→ Access denied');
          console.log('→ Details:', responseData.error);
        }
        
      } else if (apiResponse.status === 500) {
        console.log('→ Server error (Edge Function issue)');
        
        if (responseData.error?.includes('Failed to check subscription')) {
          console.log('\n🔧 MISSING: subscriptions table');
          console.log('→ Run SQL in Supabase Dashboard:');
          console.log('   See: QUICK_FIX_EDGE_FUNCTION.md Step 2');
          
        } else if (responseData.error?.includes('Failed to get plan details')) {
          console.log('\n🔧 MISSING: plans table or data');
          console.log('→ Run SQL in Supabase Dashboard:');
          console.log('   See: QUICK_FIX_EDGE_FUNCTION.md Step 2');
          
        } else if (responseData.error?.includes('Server configuration error')) {
          console.log('\n🔧 MISSING: PORTKEY_API_KEY');
          console.log('→ Add secret in Supabase Dashboard:');
          console.log('   Project Settings → Edge Functions → Secrets');
          console.log('   Add: PORTKEY_API_KEY=<your_key>');
          
        } else if (responseData.error?.includes('API key not configured')) {
          console.log('\n🔧 MISSING: Provider API key');
          console.log('→ Details:', responseData.error);
          console.log('→ Add secret in Supabase Dashboard:');
          console.log('   Project Settings → Edge Functions → Secrets');
          
        } else if (responseData.error?.includes('Failed to create virtual key')) {
          console.log('\n🔧 PORTKEY API ERROR');
          console.log('→ Details:', responseData.details);
          console.log('→ Verify PORTKEY_API_KEY is correct');
          console.log('→ Check Portkey dashboard: https://portkey.ai/');
          
        } else {
          console.log('\n🔧 UNKNOWN SERVER ERROR');
          console.log('→ Details:', responseData.error || responseData.details);
          console.log('→ Check Edge Function logs in Supabase Dashboard');
        }
        
      } else if (apiResponse.status === 404) {
        console.log('→ Edge Function not found or not deployed');
        console.log('→ Solution: Deploy get-temp-key function');
        console.log('   cd supabase/functions');
        console.log('   supabase functions deploy get-temp-key');
        
      } else {
        console.log('→ Unexpected error:', apiResponse.status);
        console.log('→ Details:', responseData);
      }
      
      console.log('\n📖 For detailed fix instructions, see:');
      console.log('   QUICK_FIX_EDGE_FUNCTION.md');
      console.log('   EDGE_FUNCTION_DIAGNOSIS.md');
    }
    
    console.log('\n🔍 === END DIAGNOSTIC ===');
    
  } catch (error: any) {
    console.error('\n❌ DIAGNOSTIC FAILED');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    
    if (error.message.includes('chrome')) {
      console.log('\n→ Run this script in browser console (F12), not Node.js');
      console.log('→ Extension must be loaded in browser');
    }
  }
})();

