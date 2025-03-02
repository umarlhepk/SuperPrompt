import { defineConfig } from 'wxt';
import { loadEnv } from 'vite';
import { resolve } from 'path';

// Load environment variables
const env = loadEnv('', process.cwd(), 'VITE_');

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifest: {
    name: 'SuperPrompt',
    description: 'AI-powered prompt enhancement for various platforms',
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
      'activeTab'
    ],
    host_permissions: [
      "https://*.clerk.accounts.dev/*",
      "https://clerk.com/*",
      "https://*.clerk.com/*",
      "https://*.supabase.co/*",
      "<all_urls>"
    ],
    oauth2: {
      client_id: env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID',
      scopes: [
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile',
        'openid'
      ],
    },
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'self'; connect-src 'self' https://clerk.accounts.dev https://clerk.com https://accounts.clerk.dev https://api.clerk.dev https://touched-stallion-47.clerk.accounts.dev https://*.supabase.co; img-src 'self' https://img.clerk.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com;"
    },
    web_accessible_resources: [
      {
        resources: ['oauth-callback.html'],
        matches: ['<all_urls>']
      }
    ]
  },
  publicDir: 'public',
  modules: ['@wxt-dev/auto-icons'],
  vite: () => ({
    define: {
      'process.env.VITE_CLERK_PUBLISHABLE_KEY': JSON.stringify(env.VITE_CLERK_PUBLISHABLE_KEY),
      'process.env.VITE_CLERK_SECRET_KEY': JSON.stringify(env.VITE_CLERK_SECRET_KEY),
      'process.env.VITE_SUPABASE_URL': JSON.stringify(env.VITE_SUPABASE_URL),
      'process.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(env.VITE_SUPABASE_ANON_KEY),
      'process.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(env.VITE_GOOGLE_CLIENT_ID),
    }
  }),
  srcDir: '.',
  outDir: '.output',
  alias: {
    '@': resolve(__dirname, './')
  }
});
