// API handler for Supabase operations
import { defineUnlistedScript } from 'wxt/sandbox';
import { supabase } from '../lib/supabase';

export default defineUnlistedScript(() => {
  console.log('API handler running');

  // Handle API requests
  chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
    if (message.type === 'API_REQUEST') {
      try {
        let response;
        
        // User operations
        if (message.endpoint === 'getUser') {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', message.userId)
            .single();
            
          if (error) throw error;
          response = data;
        } else if (message.endpoint === 'updateUser') {
          const { data, error } = await supabase
            .from('profiles')
            .update(message.data)
            .eq('id', message.userId)
            .select()
            .single();
            
          if (error) throw error;
          response = data;
        } else if (message.endpoint === 'getUsers') {
          const query = supabase
            .from('profiles')
            .select('*');
            
          if (message.limit) {
            query.limit(message.limit);
          }
          
          if (message.offset) {
            query.range(message.offset, message.offset + (message.limit || 10) - 1);
          }
          
          const { data, error } = await query;
          if (error) throw error;
          response = data;
        } else if (message.endpoint === 'deleteUser') {
          // Note: In most cases, you shouldn't delete users directly
          // Instead, deactivate them or use Supabase Auth admin APIs
          const { error } = await supabase.auth.admin.deleteUser(message.userId);
          if (error) throw error;
          response = { success: true };
        } else {
          throw new Error(`Unknown endpoint: ${message.endpoint}`);
        }
        
        sendResponse({ success: true, data: response });
      } catch (error) {
        console.error('API error:', error);
        sendResponse({ 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
      
      return true; // Required for async response
    }
  });
}); 