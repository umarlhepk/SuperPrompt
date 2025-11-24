import 'dotenv/config';
import { defineConfig } from 'wxt';
import { resolve } from 'path';

if (!process.env.VITE_EXTENSION_KEY) {
  // Fail fast so the developer knows why the ID keeps changing
  throw new Error('VITE_EXTENSION_KEY is missing – generate an RSA key and add it to your environment (see docs).');
}

if (!process.env.VITE_GOOGLE_CLIENT_ID) {
  throw new Error('VITE_GOOGLE_CLIENT_ID missing – set your Google OAuth client id');
}

// See https://wxt.dev/api/config.html
export default defineConfig({
  extensionApi: 'chrome',
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'NuePrompt',
    description: 'NuePrompt - AI-powered prompt enhancement for various platforms',
    version: '1.0.0',
    action: {
      default_popup: 'entrypoints/popup/index.html'
    },
    icons: {
      '16': 'icon.png',
      '32': 'icon.png',
      '48': 'icon.png',
      '128': 'icon.png'
    },
    background: {
      service_worker: 'entrypoints/background.ts',
      type: 'module'
    },
    permissions: [
      'storage',
      'identity',
      'tabs',
      'activeTab',
      'notifications'
    ],
    oauth2: {
      client_id: process.env.VITE_GOOGLE_CLIENT_ID!,
      scopes: [
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile'
      ]
    },
    host_permissions: [
      "https://*.supabase.co/*",
      "https://*.googleapis.com/*",
      "https://api.portkey.ai/*",
      "https://accounts.google.com/*",
      "https://oauth2.googleapis.com/*",
      "<all_urls>"
    ],

    content_security_policy: {
      extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'; img-src 'self' data: https://*.googleusercontent.com https://*.googleapis.com;"
    },
    web_accessible_resources: [
      {
        resources: ['oauth-callback.html', 'icon.png'],
        matches: [
          'https://*.google.com/*',
          'https://*.googleusercontent.com/*',
          'https://*.chromiumapp.org/*',
          'https://accounts.google.com/*',
          '<all_urls>'
        ]
      }
    ],
    key: process.env.VITE_EXTENSION_KEY!,
  },
  publicDir: 'public',
  vite: () => ({
    define: {
      'process.env.VITE_SUPABASE_URL': JSON.stringify(process.env.VITE_SUPABASE_URL || 'https://senpipxiwgpigxtxrfem.supabase.co'),
      'process.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZpZXdicWlmbGNzcmpsdGN0bnBhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzgyMzMzNDEsImV4cCI6MjA1MzgwOTM0MX0.DLtm25zD0GLFq_bFZ_goSY4jq9CrTYdHJNbi5LqsEds'),
      'process.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(process.env.VITE_GOOGLE_CLIENT_ID!),
      'process.env.VITE_PORTKEY_API_KEY': JSON.stringify(process.env.VITE_PORTKEY_API_KEY || ''),
      'process.env.VITE_PORTKEY_VIRTUAL_KEY': JSON.stringify(process.env.VITE_PORTKEY_VIRTUAL_KEY || ''),
      'process.env.VITE_PORTKEY_PROJECT_NAME': JSON.stringify('APG test'),
    }
  }),
  srcDir: '.',
  outDir: '.output',
  alias: {
    '@': resolve(__dirname, './')
  }
});
