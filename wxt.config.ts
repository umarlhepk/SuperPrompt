import { defineConfig } from 'wxt';
import { loadEnv } from 'vite';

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
      'https://*.clerk.accounts.dev/*',
      'https://clerk.com/*',
      'https://*.clerk.com/*'
    ],
    oauth2: {
      client_id: env.GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID',
      scopes: [
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile',
      ],
    },
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'self'; connect-src 'self' https://*.clerk.accounts.dev https://clerk.com https://*.clerk.com"
    }
  },
  publicDir: 'public',
  modules: ['@wxt-dev/auto-icons'],
  vite: () => ({
    define: {
      'process.env.VITE_CLERK_PUBLISHABLE_KEY': JSON.stringify(env.VITE_CLERK_PUBLISHABLE_KEY),
      'process.env.VITE_CLERK_SECRET_KEY': JSON.stringify(env.VITE_CLERK_SECRET_KEY),
    }
  })
});
